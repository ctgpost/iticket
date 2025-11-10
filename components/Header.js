function Header({ user, onLogout, onMobileMenuToggle }) {
  try {
    const [showDropdown, setShowDropdown] = React.useState(false);

    return (
      <header 
        className="h-14 sm:h-16 flex items-center justify-between px-3 sm:px-6 backdrop-blur-sm"
        style={{backgroundColor: 'var(--card)', borderBottom: '1px solid var(--border)'}}
        data-name="header"
        data-file="components/Header.js"
      >
        <div className="flex items-center gap-2 sm:gap-4">
          <button 
            onClick={onMobileMenuToggle}
            className="lg:hidden p-2 rounded-lg"
            style={{color: 'var(--luxury-gold)'}}
          >
            <div className="icon-menu text-2xl"></div>
          </button>
          <div className="icon-plane text-xl sm:text-2xl animate-float" style={{color: 'var(--luxury-gold)'}}></div>
          <h1 className="text-xs sm:text-lg md:text-xl font-semibold" style={{color: 'var(--foreground)'}}>Air Travel Management</h1>
        </div>
        
        <div className="relative">
          <button 
            className="flex items-center gap-2 sm:gap-3 px-2 sm:px-4 py-2 rounded-lg transition-all duration-200"
            style={{backgroundColor: 'transparent'}}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--secondary)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            onClick={() => setShowDropdown(!showDropdown)}
          >
            <div className="w-9 h-9 rounded-full flex items-center justify-center" 
                 style={{background: 'linear-gradient(135deg, var(--luxury-gold), var(--luxury-bronze))'}}>
              <div className="icon-user text-xl text-white"></div>
            </div>
            <div className="text-left hidden sm:block">
              <div className="font-medium text-sm" style={{color: 'var(--foreground)'}}>{user.username}</div>
              <div className="text-xs capitalize opacity-70" style={{color: 'var(--foreground)'}}>
                {user.role}
              </div>
            </div>
            <div className="icon-chevron-down text-lg opacity-70" style={{color: 'var(--foreground)'}}></div>
          </button>
          
          {showDropdown && (
            <div 
              className="absolute right-0 mt-2 w-48 rounded-lg shadow-lg py-2 animate-luxury-fade"
              style={{backgroundColor: 'var(--card)', border: '1px solid var(--border)'}}
            >
              <button 
                className="w-full px-4 py-2 text-left flex items-center gap-2 transition-all duration-200"
                style={{color: 'var(--foreground)'}}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--secondary)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                onClick={onLogout}
              >
                <div className="icon-log-out text-lg" style={{color: 'var(--destructive)'}}></div>
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </header>
    );
  } catch (error) {
    console.error('Header component error:', error);
    return null;
  }
}