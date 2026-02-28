function EntrySection({ onSelectRole }) {
  return (
    <div className="entry-container">
      <div className="entry-header">
        <div className="logo-icon large">⬡</div>
        <h1 className="entry-title">NeuralMesh</h1>
        <p className="entry-subtitle">Decentralized AI Model Marketplace</p>
      </div>
      
      <div className="entry-cards">
        <RoleCard 
          role="creator"
          icon="⚡"
          title="Register Model"
          description="Deploy your AI models to the blockchain. Upload to IPFS, set your price, and start earning ETH."
          features={["Upload via IPFS", "Set custom pricing", "Earn royalties"]}
          onSelect={onSelectRole}
        />
        <RoleCard 
          role="buyer"
          icon="🛒"
          title="Purchase Model"
          description="Browse and buy AI models from top creators. Get instant access and start using powerful ML models."
          features={["Browse marketplace", "Instant access", "Pay per use"]}
          onSelect={onSelectRole}
        />
      </div>

      <div className="entry-footer">
        <p>Connect your wallet to get started</p>
      </div>
    </div>
  );
}

function RoleCard({ role, icon, title, description, features, onSelect }) {
  return (
    <div className={`entry-card ${role}`} onClick={() => onSelect(role)}>
      <div className="entry-card-icon">{icon}</div>
      <h2 className="entry-card-title">{title}</h2>
      <p className="entry-card-desc">{description}</p>
      <ul className="entry-features">
        {features.map((f, i) => <li key={i}>{f}</li>)}
      </ul>
      <button className={`entry-btn ${role}-btn`}>
        I'm a {role === 'creator' ? 'Creator' : 'Buyer'} →
      </button>
    </div>
  );
}

export default EntrySection;