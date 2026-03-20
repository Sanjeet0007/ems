const Toast = ({ message, type, onClose }) => {
  return (
    <div className="toast-container">
      <div className={`toast ${type}`} onClick={onClose}>
        <i className={`fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}`}></i>
        <span>{message}</span>
        <button 
          style={{ 
            background: 'none', 
            border: 'none', 
            marginLeft: 'auto', 
            cursor: 'pointer',
            color: type === 'success' ? '#10b981' : '#ef4444'
          }}
        >
          <i className="fas fa-times"></i>
        </button>
      </div>
    </div>
  );
};

export default Toast;
