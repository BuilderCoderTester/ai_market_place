import ModelCard from '../cards/ModelCard';

function BuyerPanel({ 
  models,
  isLoading,
  account,
  onPurchase,
  onCheckAccess,
  onLogInference,
  onRate,
  onUseModel
}) {
  return (
    <div className="buyer-view">
      <div className="models-header">
        <div>
          <div className="section-label">// Marketplace</div>
          <div className="section-title">Available Models</div>
        </div>
        <div className="count-badge">{models.length} listed</div>
      </div>

      {models.length === 0 && !isLoading ? (
        <div className="empty-state">
          <div className="empty-icon">⬡</div>
          <div>No models available yet. Check back later!</div>
        </div>
      ) : (
        <div className="models-grid">
          {models.map(model => (
            <ModelCard
              key={model.id}
              model={model}
              isLoading={isLoading}
              isCreator={false}
              account={account}
              onPurchase={onPurchase}
              onCheckAccess={onCheckAccess}
              onLogInference={onLogInference}
              onRate={onRate}
              onUseModel={onUseModel}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default BuyerPanel;