const PINATA_API_KEY = "3ebf6f95016fc17d5127";
const PINATA_SECRET_KEY = "f23393b757a649465c8d92d3e3424646dd63afc59f320cafa94953364b7d34b9";

/**
 * Uploads model metadata to Pinata IPFS using API Key + Secret Key
 * @param {Object} metadata - The model metadata object
 * @param {string} metadata.name - Model name
 * @param {string} metadata.description - Model description
 * @param {string} metadata.version - Model version
 * @param {string} metadata.framework - ML framework (pytorch, tensorflow, etc.)
 * @param {string} metadata.huggingFaceUrl - Hugging Face model URL (primary source)
 * @param {string} [metadata.modelCID] - Optional: IPFS CID if model also on IPFS
 * @param {string} [metadata.coverImageCID] - Optional CID for cover image
 * @param {Array} metadata.tags - Array of tags
 * @param {string} metadata.license - License type
 * @param {string} metadata.accuracy - Model accuracy
 * @param {string} metadata.dataset - Dataset used
 * @param {string} metadata.creator - Creator wallet address
 * @returns {Promise<string>} - Returns the IPFS CID (starts with Qm...)
 */
export const uploadModelMetadata = async (metadata) => {
  if (!PINATA_API_KEY || !PINATA_SECRET_KEY) {
    throw new Error('Pinata API credentials not configured');
  }

  // Validate required fields
  const requiredFields = ['name', 'description', 'version', 'framework', 'huggingFaceUrl', 'creator'];
  const missingFields = requiredFields.filter(field => !metadata[field]);
  
  if (missingFields.length > 0) {
    throw new Error(`Missing required metadata fields: ${missingFields.join(', ')}`);
  }

  // Validate Hugging Face URL format
  if (!metadata.huggingFaceUrl.includes('huggingface.co')) {
    throw new Error('Invalid Hugging Face URL');
  }

  try {
    const data = JSON.stringify({
      pinataContent: {
        ...metadata,
        uploadedAt: new Date().toISOString(),
        type: 'ai-model-metadata'
      },
      pinataMetadata: {
        name: `model-${metadata.name.replace(/\s+/g, '-').toLowerCase()}-metadata.json`,
        keyvalues: {
          modelName: metadata.name,
          framework: metadata.framework,
          version: metadata.version,
          creator: metadata.creator,
          type: 'ai-model'
        }
      }
    });

    const response = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'pinata_api_key': PINATA_API_KEY,
        'pinata_secret_api_key': PINATA_SECRET_KEY
      },
      body: data
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.details || `Pinata upload failed: ${response.statusText}`);
    }

    const result = await response.json();
    
    // Return the IPFS hash (CID)
    return result.IpfsHash;
  } catch (error) {
    console.error('Pinata upload error:', error);
    throw new Error(`Failed to upload metadata: ${error.message}`);
  }
};

/**
 * Uploads a file to Pinata (for cover images) using API Key + Secret Key
 * @param {File} file - The file to upload
 * @param {string} name - Optional custom name for the file
 * @returns {Promise<string>} - Returns the IPFS CID
 */
export const uploadFileToPinata = async (file, name = null) => {
  if (!PINATA_API_KEY || !PINATA_SECRET_KEY) {
    throw new Error('Pinata API credentials not configured');
  }

  try {
    const formData = new FormData();
    formData.append('file', file);
    
    const metadata = JSON.stringify({
      name: name || file.name,
      keyvalues: {
        type: 'cover-image',
        originalName: file.name,
        size: file.size.toString()
      }
    });
    formData.append('pinataMetadata', metadata);

    const response = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
      method: 'POST',
      headers: {
        'pinata_api_key': PINATA_API_KEY,
        'pinata_secret_api_key': PINATA_SECRET_KEY
      },
      body: formData
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.details || 'File upload failed');
    }

    const result = await response.json();
    return result.IpfsHash;
  } catch (error) {
    console.error('File upload error:', error);
    throw new Error(`Failed to upload file: ${error.message}`);
  }
};

/**
 * Tests authentication with Pinata API using API Key + Secret Key
 * @returns {Promise<boolean>} - Returns true if authenticated
 */
export const testPinataAuthentication = async () => {
  if (!PINATA_API_KEY || !PINATA_SECRET_KEY) {
    throw new Error('Pinata API credentials not configured');
  }

  try {
    const response = await fetch('https://api.pinata.cloud/data/testAuthentication', {
      method: 'GET',
      headers: {
        'pinata_api_key': PINATA_API_KEY,
        'pinata_secret_api_key': PINATA_SECRET_KEY
      }
    });

    if (!response.ok) {
      throw new Error('Authentication failed');
    }

    const data = await response.json();
    return data.message === "Congratulations! You are communicating with the Pinata API!";
  } catch (error) {
    console.error('Pinata auth test error:', error);
    throw new Error(`Authentication test failed: ${error.message}`);
  }
};