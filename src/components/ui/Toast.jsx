import { useEffect } from 'react';

const ICONS = {
  success: { icon: '✓', color: '#34d399' },
  error: { icon: '✕', color: '#f87171' },
  info: { icon: 'ℹ', color: '#6366f1' }
};

function Toast({ message, type = 'info', onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const { icon, color } = ICONS[type] || ICONS.info;

  return (
    <div className="toast" style={{ 
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      background: '#1a1a2e',
      border: '1px solid #2d2d44',
      borderRadius: '8px',
      padding: '12px 16px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      zIndex: 1000,
      animation: 'slideIn 0.3s ease'
    }}>
      <span style={{ color, fontWeight: 700, fontSize: 16 }}>{icon}</span>
      <span style={{ color: '#e8e8f0', fontSize: 14 }}>{message}</span>
    </div>
  );
}

export default Toast;