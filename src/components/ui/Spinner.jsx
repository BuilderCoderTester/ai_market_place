function Spinner({ size = 20 }) {
  return (
    <div 
      className="spinner" 
      style={{ 
        width: size, 
        height: size,
        border: `${size/6}px solid rgba(255,255,255,0.3)`,
        borderTopColor: 'white',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
      }} 
    />
  );
}

export default Spinner;