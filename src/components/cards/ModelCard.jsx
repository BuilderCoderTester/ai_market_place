import StarRating from '../ui/StarRating';

function ModelCard({ 
  model, 
  isLoading, 
  isCreator,
  account,
  onPurchase, 
  onCheckAccess, 
  onLogInference, 
  onRate,
  onUpdatePrice,
  onRemove,
  onUseModel
}) {
  const usagePct = Math.min(Number(model.usage) * 5, 100);

  return (
    <div className="model-card">
      <div className="model-id-badge">MODEL #{model.id}</div>
      <div className="model-price">{model.price}<span>ETH</span></div>
      
      <StarRating 
        rating={model.avgRating} 
        onRate={(r) => onRate(model.id, r)}
        hasAccess={model.userHasAccess}
        hasRated={model.userHasRated}
        disabled={isLoading}
      />
      
      <div className="model-meta">
        <div className="meta-row">
          <span className="meta-key">CID</span>
          <span className="meta-val" title={model.cid}>
            {model.cid.slice(0, 20)}...
          </span>
        </div>
        <div className="meta-row">
          <span className="meta-key">Creator</span>
          <span className="meta-val">
            {model.creator.slice(0, 6)}…{model.creator.slice(-4)}
          </span>
        </div>
      </div>
      
      <div className="usage-bar-wrap">
        <div className="usage-label">
          <span>Usage</span>
          <span>{model.usage} inferences</span>
        </div>
        <div className="usage-bar-track">
          <div className="usage-bar-fill" style={{ width: `${usagePct}%` }} />
        </div>
      </div>
      
      <div className="card-actions">
        {!isCreator && (
          <>
            <button 
              className="btn btn-buy" 
              onClick={() => onPurchase(model.id, model.price)} 
              disabled={isLoading || model.userHasAccess}
            >
              {model.userHasAccess ? "Owned" : "Buy"}
            </button>
            
            {model.userHasAccess && (
              <button 
                className="btn btn-use" 
                onClick={() => onUseModel(model)}
                disabled={isLoading}
              >
                Use Model
              </button>
            )}
          </>
        )}
        
        <button 
          className="btn btn-check" 
          onClick={() => onCheckAccess(model.id)} 
          disabled={isLoading}
        >
          Access
        </button>
        
        <button 
          className="btn btn-log" 
          onClick={() => onLogInference(model.id)} 
          disabled={isLoading || !model.userHasAccess}
        >
          Log
        </button>
        
        {isCreator && (
          <>
            <button 
              className="btn btn-edit" 
              onClick={() => onUpdatePrice(model.id)} 
              disabled={isLoading}
            >
              Edit
            </button>
            <button 
              className="btn btn-danger" 
              onClick={() => onRemove(model.id)} 
              disabled={isLoading}
            >
              Remove
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default ModelCard;