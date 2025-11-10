function MobileBottomNav({ currentPage, onPageChange, userRole }) {
  try {
    const navItems = [
      { id: 'dashboard', icon: 'layout-dashboard', label: 'Home' },
      { id: 'booking', icon: 'calendar-check', label: 'Booking' },
      { id: 'reports', icon: 'file-text', label: 'Reports' },
      { id: 'settings', icon: 'settings', label: 'Settings' }
    ];

    return (
      <nav 
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-sm"
        style={{backgroundColor: 'var(--card)', borderColor: 'var(--border)'}}
        data-name="mobile-bottom-nav"
        data-file="components/MobileBottomNav.js"
      >
        <div className="grid grid-cols-4 gap-1 p-2">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => onPageChange(item.id)}
              className={`mobile-nav-item ${currentPage === item.id ? 'active' : ''}`}
            >
              <div className={`icon-${item.icon} text-xl`}></div>
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    );
  } catch (error) {
    console.error('MobileBottomNav component error:', error);
    return null;
  }
}