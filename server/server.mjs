import express from 'express';
import cors from 'cors';
import FormData from 'form-data';
import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const PINATA_API_KEY = process.env.PINATA_API_KEY;
const PINATA_SECRET_KEY = process.env.PINATA_SECRET_API_KEY;

if (!PINATA_API_KEY || !PINATA_SECRET_KEY) {
  console.error('❌ Missing Pinata API keys. Set PINATA_API_KEY and PINATA_SECRET_API_KEY in .env');
  process.exit(1);
}

const validateMetadata = (body) => {
  const { name, description, accuracy, modelType, framework, version } = body;
  
  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    throw new Error('Model name is required and must be a non-empty string');
  }
  
  if (name.length > 100) {
    throw new Error('Model name must be less than 100 characters');
  }
  
  if (accuracy && (isNaN(accuracy) || accuracy < 0 || accuracy > 100)) {
    throw new Error('Accuracy must be a number between 0 and 100');
  }
  
  return {
    name: name.trim(),
    description: (description || 'No description provided').trim(),
    accuracy: accuracy ? `${accuracy}%` : 'N/A',
    modelType: modelType || 'unknown',
    framework: framework || 'unknown',
    version: version || '1.0.0',
    timestamp: new Date().toISOString(),
    schema: 'neuralmesh-v1'
  };
};

app.post('/upload', async (req, res) => {
  console.log('📥 Upload request received:', { 
    name: req.body?.name, 
    ip: req.ip,
    timestamp: new Date().toISOString() 
  });
  
  try {
    const metadata = validateMetadata(req.body);

    const formData = new FormData();
    const fileBuffer = Buffer.from(JSON.stringify(metadata, null, 2));
    
    formData.append('file', fileBuffer, {
      filename: `model-${metadata.name.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.json`,
      contentType: 'application/json'
    });

    const pinataMetadata = JSON.stringify({
      name: `NeuralMesh: ${metadata.name}`,
      keyvalues: {
        type: 'ai-model',
        framework: metadata.framework,
        accuracy: metadata.accuracy,
        schema: metadata.schema,
        timestamp: metadata.timestamp
      }
    });
    formData.append('pinataMetadata', pinataMetadata);

    const pinataOptions = JSON.stringify({
      cidVersion: 1,
      wrapWithDirectory: false
    });
    formData.append('pinataOptions', pinataOptions);

    console.log('📤 Uploading to Pinata...');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const response = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
      method: 'POST',
      headers: {
        'pinata_api_key': PINATA_API_KEY,
        'pinata_secret_api_key': PINATA_SECRET_KEY,
        ...formData.getHeaders()
      },
      body: formData,
      signal: controller.signal
    });

    clearTimeout(timeout);

    const result = await response.json();
    
    if (!response.ok) {
      console.error('❌ Pinata API error:', result);
      throw new Error(result.error?.details || result.message || 'Pinata upload failed');
    }

    console.log('✅ Upload successful:', {
      cid: result.IpfsHash,
      name: metadata.name,
      size: result.PinSize
    });

    res.json({ 
      success: true, 
      cid: result.IpfsHash,
      url: `https://gateway.pinata.cloud/ipfs/${result.IpfsHash}`,
      pinataUrl: `https://app.pinata.cloud/pins/${result.IpfsHash}`,
      metadata: {
        name: metadata.name,
        timestamp: metadata.timestamp
      }
    });
    
  } catch (error) {
    console.error('❌ Upload failed:', error.message);
    
    if (error.name === 'AbortError') {
      return res.status(504).json({ error: 'Upload timeout - please try again' });
    }
    
    const statusCode = error.message.includes('required') ? 400 : 500;
    res.status(statusCode).json({ 
      error: error.message,
      code: statusCode === 400 ? 'VALIDATION_ERROR' : 'UPLOAD_FAILED'
    });
  }
});

app.get('/verify/:cid', async (req, res) => {
  try {
    const { cid } = req.params;
    
    if (!cid || !cid.startsWith('Qm')) {
      return res.status(400).json({ error: 'Invalid CID format' });
    }

    const response = await fetch(`https://gateway.pinata.cloud/ipfs/${cid}`, {
      method: 'HEAD',
      timeout: 5000
    });

    res.json({
      exists: response.ok,
      cid: cid,
      accessible: response.ok
    });
    
  } catch (error) {
    res.status(500).json({ error: 'Verification failed', details: error.message });
  }
});

app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    pinataConfigured: true,
    version: '1.1.0'
  });
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 NeuralMesh IPFS Server running on http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
  console.log('✅ Pinata API configured');
});