function Alert({ type, message, onClose }) {
  try {
    const icons = {
      success: 'check-circle',
      error: 'x-circle',
      warning: 'alert-triangle',
      info: 'info'
    };

    const colors = {
      success: 'var(--luxury-gold)',
      error: 'var(--destructive)',
      warning: 'var(--cream-600)',
      info: 'var(--luxury-bronze)'
    };

    return (
      <div 
        className="fixed top-4 right-4 z-50 card flex items-center gap-3 min-w-80 shadow-xl animate-luxury-fade"
        data-name="alert"
        data-file="components/Alert.js"
      >
        <div className={`icon-${icons[type]} text-2xl`} style={{color: colors[type]}}></div>
        <div className="flex-1">
          <p className="font-medium">{message}</p>
        </div>
        <button onClick={onClose} className="p-1 rounded transition-all duration-200"
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--secondary)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
          <div className="icon-x text-lg opacity-70" style={{color: 'var(--foreground)'}}></div>
        </button>
      </div>
    );
  } catch (error) {
    console.error('Alert component error:', error);
    return null;
  }
}