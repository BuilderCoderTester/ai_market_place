import { useState, useRef,useEffect } from 'react';
import ModelCard from '../cards/ModelCard';
import Spinner from '../ui/Spinner';
import { uploadModelMetadata, uploadFileToPinata } from '../../utils/pinata';

function CreatorPanel({ 
  account,
  models,
  isLoading,
  balance,
  onRegister,
  onUpdatePrice,
  onRemove,
  onPurchase,
  onCheckAccess,
  onLogInference,
  onRate,
  onUseModel,
  onWithdraw,
  notify
}) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isUploading, setIsUploading] = useState(false);
  
  const [metadataForm, setMetadataForm] = useState({
    name: '',
    description: '',
    version: '1.0.0',
    framework: 'pytorch',
    huggingFaceUrl: '',
    tags: '',
    license: 'MIT',
    accuracy: '',
    dataset: '',
    coverImage: null
  });
  
  const [metadataCID, setMetadataCID] = useState('');
  const [price, setPrice] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [newPrice, setNewPrice] = useState('');
  const fileInputRef = useRef(null);

  // SAFE FILTER: Check if models exist and have creator property
  const myModels = models?.filter(m => {
    // Ensure m exists and has creator property
    if (!m || !m.creator || !account) return false;
    return m.creator.toLowerCase() === account.toLowerCase();
  }) || [];
// In CreatorPanel, add this at the top of the component
useEffect(() => {
  if (!account) {
    // Reset state when disconnected
    setCurrentStep(1);
    setMetadataCID('');
    setPrice('');
  }
}, [account]);
  const handleCoverImageSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.size > 5 * 1024 * 1024) {
      notify("Image too large. Max 5MB", "error");
      return;
    }
    
    setMetadataForm({ ...metadataForm, coverImage: file });
  };

  const handleUploadToPinata = async (e) => {
    e.preventDefault();
    
    if (!account) {
      notify("Please connect your wallet first", "error");
      return;
    }
    
    if (!metadataForm.name.trim()) {
      notify("Model name is required", "error");
      return;
    }
    if (!metadataForm.description.trim()) {
      notify("Description is required", "error");
      return;
    }
    if (!metadataForm.huggingFaceUrl.trim()) {
      notify("Hugging Face URL is required", "error");
      return;
    }

    setIsUploading(true);
    
    try {
      let coverImageCID = '';
      
      if (metadataForm.coverImage) {
        notify("Uploading cover image...", "info");
        coverImageCID = await uploadFileToPinata(
          metadataForm.coverImage, 
          `${metadataForm.name}-cover`
        );
      }
      
      const metadata = {
        name: metadataForm.name,
        description: metadataForm.description,
        version: metadataForm.version,
        framework: metadataForm.framework,
        huggingFaceUrl: metadataForm.huggingFaceUrl,
        coverImageCID: coverImageCID,
        tags: metadataForm.tags.split(',').map(t => t.trim()).filter(t => t),
        license: metadataForm.license,
        accuracy: metadataForm.accuracy,
        dataset: metadataForm.dataset,
        creator: account, // This ensures creator is set
        createdAt: new Date().toISOString()
      };
      
      notify("Uploading metadata to Pinata...", "info");
      const cid = await uploadModelMetadata(metadata);
      
      setMetadataCID(cid);
      setCurrentStep(2);
      notify("Metadata uploaded! CID received.", "success");
      
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setIsUploading(false);
    }
  };

  const handleRegisterOnBlockchain = async (e) => {
    e.preventDefault();
    
    if (!account) {
      notify("Please connect your wallet", "error");
      return;
    }
    
    if (!price || parseFloat(price) <= 0) {
      notify("Valid price required", "error");
      return;
    }
    
    if (!metadataCID) {
      notify("No CID found. Please upload metadata first.", "error");
      return;
    }

    try {
      await onRegister(metadataCID, price);
      
      setMetadataForm({
        name: '',
        description: '',
        version: '1.0.0',
        framework: 'pytorch',
        huggingFaceUrl: '',
        tags: '',
        license: 'MIT',
        accuracy: '',
        dataset: '',
        coverImage: null
      });
      setMetadataCID('');
      setPrice('');
      setCurrentStep(1);
      
      notify("Model registered on blockchain!", "success");
      
    } catch (error) {
      notify("Registration failed: " + error.message, "error");
    }
  };

  const handleUpdate = (id) => {
    onUpdatePrice(id, newPrice);
    setEditingId(null);
    setNewPrice('');
  };

  const handleBack = () => {
    setCurrentStep(1);
    setMetadataCID('');
    setPrice('');
  };

  // If account is not connected, show connect message
  if (!account) {
    return (
      <div className="creator-view">
        <div className="panel">
          <div className="section-label">// Error</div>
          <div className="section-title">Wallet Not Connected</div>
          <p>Please connect your MetaMask wallet to register models.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="creator-view">
      {currentStep === 1 && (
        <div className="panel">
          <div className="section-label">// Step 1 of 2</div>
          <div className="section-title">Upload Model Metadata to Pinata</div>
          
          <div className="step-indicator">
            <div className="step active">
              <span className="step-number">1</span>
              <span className="step-label">Pinata Upload</span>
            </div>
            <div className="step-line"></div>
            <div className="step">
              <span className="step-number">2</span>
              <span className="step-label">Blockchain</span>
            </div>
          </div>

          <div className="helper-box info">
            <strong>Prerequisite:</strong> Upload your model files to Hugging Face first, then fill in the details below.
          </div>

          <form onSubmit={handleUploadToPinata}>
            <div className="form-grid">
              <div className="form-group full">
                <label>Hugging Face Model URL *</label>
                <input 
                  type="url" 
                  placeholder="https://huggingface.co/username/model-name" 
                  value={metadataForm.huggingFaceUrl}
                  onChange={e => setMetadataForm({...metadataForm, huggingFaceUrl: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Model Name *</label>
                <input 
                  type="text" 
                  placeholder="My Awesome Model" 
                  value={metadataForm.name}
                  onChange={e => setMetadataForm({...metadataForm, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Version</label>
                <input 
                  type="text" 
                  placeholder="1.0.0" 
                  value={metadataForm.version}
                  onChange={e => setMetadataForm({...metadataForm, version: e.target.value})}
                />
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Framework *</label>
                <select 
                  value={metadataForm.framework}
                  onChange={e => setMetadataForm({...metadataForm, framework: e.target.value})}
                  required
                >
                  <option value="pytorch">PyTorch</option>
                  <option value="tensorflow">TensorFlow</option>
                  <option value="sklearn">Scikit-Learn</option>
                  <option value="onnx">ONNX</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>Accuracy (%)</label>
                <input 
                  type="number" 
                  step="0.01"
                  placeholder="95.5" 
                  value={metadataForm.accuracy}
                  onChange={e => setMetadataForm({...metadataForm, accuracy: e.target.value})}
                />
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group full">
                <label>Description *</label>
                <textarea 
                  placeholder="Describe your model..." 
                  value={metadataForm.description}
                  onChange={e => setMetadataForm({...metadataForm, description: e.target.value})}
                  rows={4}
                  required
                />
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Tags</label>
                <input 
                  type="text" 
                  placeholder="nlp, classification, bert" 
                  value={metadataForm.tags}
                  onChange={e => setMetadataForm({...metadataForm, tags: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>License</label>
                <select 
                  value={metadataForm.license}
                  onChange={e => setMetadataForm({...metadataForm, license: e.target.value})}
                >
                  <option value="MIT">MIT</option>
                  <option value="Apache-2.0">Apache 2.0</option>
                  <option value="GPL-3.0">GPL 3.0</option>
                  <option value="Proprietary">Proprietary</option>
                </select>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Dataset Used</label>
                <input 
                  type="text" 
                  placeholder="Dataset name" 
                  value={metadataForm.dataset}
                  onChange={e => setMetadataForm({...metadataForm, dataset: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Cover Image</label>
                <input 
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleCoverImageSelect}
                  style={{ display: 'none' }}
                />
                <div className="file-upload-btn" onClick={() => fileInputRef.current?.click()}>
                  {metadataForm.coverImage ? metadataForm.coverImage.name : "📷 Choose Image"}
                </div>
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={isUploading}
            >
              {isUploading ? (
                <><Spinner size={16} /> Uploading...</>
              ) : (
                "→ Upload Metadata & Get CID"
              )}
            </button>
          </form>
        </div>
      )}

      {currentStep === 2 && (
        <div className="panel">
          <div className="section-label">// Step 2 of 2</div>
          <div className="section-title">Register on Blockchain</div>
          
          <div className="step-indicator">
            <div className="step active completed">
              <span className="step-number">✓</span>
              <span className="step-label">Pinata Upload</span>
            </div>
            <div className="step-line active"></div>
            <div className="step active">
              <span className="step-number">2</span>
              <span className="step-label">Blockchain</span>
            </div>
          </div>

          <div className="cid-result">
            <h4>✅ Metadata Uploaded!</h4>
            <div className="cid-box">
              <label>Your Metadata CID:</label>
              <code>{metadataCID}</code>
            </div>
          </div>

          <form onSubmit={handleRegisterOnBlockchain}>
            <div className="form-grid">
              <div className="form-group full">
                <label>Price (ETH) *</label>
                <input 
                  type="number" 
                  step="0.001"
                  min="0.001"
                  placeholder="0.05" 
                  value={price}
                  onChange={e => setPrice(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={handleBack}>
                ← Back
              </button>
              <button type="submit" className="btn btn-primary" disabled={isLoading}>
                {isLoading ? <><Spinner size={16} /> Confirming...</> : "→ Register on Blockchain"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="models-header">
        <div>
          <div className="section-label">// Your Models</div>
          <div className="section-title">My Deployments</div>
        </div>
        <div className="balance-display">
          <span>Balance: {parseFloat(balance || 0).toFixed(4)} ETH</span>
          {parseFloat(balance || 0) > 0 && (
            <button onClick={onWithdraw} className="btn btn-small">
              Withdraw
            </button>
          )}
        </div>
      </div>
      
      {myModels.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <div>No models registered yet</div>
        </div>
      ) : (
        <div className="models-grid">
          {myModels.map(model => (
            <div key={model.id}>
              {editingId === model.id ? (
                <EditCard 
                  price={newPrice}
                  onChange={setNewPrice}
                  onSave={() => handleUpdate(model.id)}
                  onCancel={() => { setEditingId(null); setNewPrice(''); }}
                  isLoading={isLoading}
                />
              ) : (
                <ModelCard
                  model={model}
                  isLoading={isLoading}
                  isCreator={true}
                  account={account}
                  onPurchase={onPurchase}
                  onCheckAccess={onCheckAccess}
                  onLogInference={onLogInference}
                  onRate={onRate}
                  onUpdatePrice={setEditingId}
                  onRemove={onRemove}
                  onUseModel={onUseModel}
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EditCard({ price, onChange, onSave, onCancel, isLoading }) {
  return (
    <div className="model-card edit-mode">
      <div className="section-label">Update Price</div>
      <input 
        type="number"
        step="0.001"
        placeholder="New price in ETH" 
        value={price}
        onChange={e => onChange(e.target.value)}
      />
      <div className="edit-actions">
        <button className="btn btn-primary" onClick={onSave} disabled={isLoading}>
          Save
        </button>
        <button className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export default CreatorPanel;