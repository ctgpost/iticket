function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  if (!isOpen) return null;

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-2xl',
    lg: 'max-w-4xl',
    xl: 'max-w-6xl'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 animate-luxury-fade" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
      <div className={`card ${sizes[size]} w-full max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg sm:text-xl md:text-2xl font-semibold" style={{color: 'var(--foreground)'}}>{title}</h2>
          <button 
            onClick={onClose} 
            className="p-2 rounded-lg transition-all duration-200"
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--secondary)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <div className="icon-x text-xl opacity-70" style={{color: 'var(--foreground)'}}></div>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
