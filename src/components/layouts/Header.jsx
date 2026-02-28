import Spinner from '../ui/Spinner';

function Header({ 
  userRole, 
  account, 
  balance, 
  isLoading,
  onBack, 
  onConnect, 
  onWithdraw 
}) {
  return (
    <header className="header">
      <div className="logo" onClick={onBack} style={{ cursor: 'pointer' }}>
        <div className="logo-icon">⬡</div>
        <div>
          <div className="logo-text">NeuralMesh</div>
          <div className="logo-sub">
            {userRole === 'creator' ? 'Creator Portal' : 'Marketplace'}
          </div>
        </div>
      </div>
      
      <div className="header-actions">
        {parseFloat(balance) > 0 && (
          <div 
            className="balance-pill" 
            onClick={onWithdraw} 
            style={{ cursor: 'pointer' }}
          >
            <span>💰 {parseFloat(balance).toFixed(4)} ETH</span>
            <button className="btn btn-small">Withdraw</button>
          </div>
        )}
        
        <button className="btn btn-secondary" onClick={onBack}>
          ← Switch Role
        </button>
        
        <button 
          className={`wallet-btn ${account ? "connected" : ""}`} 
          onClick={onConnect} 
          disabled={isLoading}
        >
          {account ? (
            <>
              <div className="status-dot" />
              {account.slice(0, 6)}…{account.slice(-4)}
            </>
          ) : (
            <>{isLoading ? <Spinner size={16} /> : "⬡"} Connect Wallet</>
          )}
        </button>
      </div>
    </header>
  );
}

export default Header;