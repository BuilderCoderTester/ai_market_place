import { useState } from 'react';
import Spinner from '../ui/Spinner';

function InferenceModal({ model, account, onClose, onNotify }) {
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async () => {
    if (!inputText.trim()) {
      onNotify("Please enter some text", "error");
      return;
    }
    console.log(inputText)
    setIsLoading(true);
    try {
      const response = await fetch("https://mossaicman-model-inference.hf.space/embed", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model_id: model.id,
          user_address: account,
          text: inputText
        })
      });
      console.log("response ",response)
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || "Inference failed");
      }

      const data = await response.json();
      console.log("the dats is ",data)
      setResult(data);
      onNotify("Inference completed!", "success");
    } catch (error) {
      onNotify(error.message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    const blob = new Blob(
      [JSON.stringify(result.embedding, null, 2)], 
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `embedding-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Model #{model.id} - Inference</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        
        <div className="model-info-bar">
          <span>Price: {model.price} ETH</span>
          <span>Usage: {model.usage} times</span>
        </div>

        <div className="inference-form">
          <label>Enter text for embedding:</label>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste your paragraph here..."
            rows={6}
            maxLength={10000}
            disabled={isLoading}
          />
          <div className="char-count">{inputText.length}/10000</div>
        </div>

        <div className="action-buttons">
          <button 
            className="btn btn-primary" 
            onClick={handleSubmit}
            disabled={isLoading || !inputText.trim()}
          >
            {isLoading ? (
              <><Spinner size={16} /> Processing...</>
            ) : (
              "Get Embedding"
            )}
          </button>
        </div>

        {result && (
          <div className="result-section">
            <h3>Result ({result.dimension} dimensions):</h3>
            <div className="vector-preview">
              [{result.output.slice(0, 5).map(n => n.toFixed(4)).join(", ")} ... 
              {result.output.slice(-3).map(n => n.toFixed(4)).join(", ")}]
            </div>
            <div className="result-meta">
              <span>Time: {result.processing_time_ms}ms</span>
            </div>
            <button className="btn btn-small" onClick={handleDownload}>
              Download JSON
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default InferenceModal;