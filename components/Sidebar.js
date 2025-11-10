function Sidebar({ currentPage, onPageChange, userRole, mobileMenuOpen, onMobileMenuClose }) {
  try {
    const [isCollapsed, setIsCollapsed] = React.useState(false);

    const menuItems = [
      { id: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard', roles: ['admin', 'manager', 'staff'] },
      { id: 'countries', label: 'Countries', icon: 'globe', roles: ['admin', 'manager', 'staff'] },
      { id: 'purchase', label: 'Ticket Purchase', icon: 'shopping-cart', roles: ['admin'] },
      { id: 'umrah-group-ticket', label: 'Umrah Group Ticket', icon: 'users', roles: ['admin'] },
      { id: 'booking', label: 'Booking & Sales', icon: 'calendar-check', roles: ['admin', 'manager', 'staff'] },
      { id: 'umrah', label: 'Umrah Module', icon: 'user', roles: ['admin', 'manager'] },
      { id: 'reports', label: 'Reports', icon: 'file-text', roles: ['admin', 'manager', 'staff'] },
      { id: 'users', label: 'User Management', icon: 'users-cog', roles: ['admin'] },
      { id: 'settings', label: 'Settings', icon: 'settings', roles: ['admin', 'manager'] },
    ];

    const visibleItems = menuItems.filter(item => item.roles.includes(userRole));

    return (
      <>
        {mobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={onMobileMenuClose}
          ></div>
        )}
        <aside 
          className={`${isCollapsed ? 'w-16' : 'w-64'} transition-all duration-300 flex flex-col animate-velvet-slide fixed lg:relative h-full z-50 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
          style={{backgroundColor: 'var(--card)', borderRight: '1px solid var(--border)'}}
          data-name="sidebar"
          data-file="components/Sidebar.js"
        >
        <div className="p-3 sm:p-6 flex items-center justify-between">
          {!isCollapsed && (
            <h2 className="text-lg sm:text-xl font-semibold" style={{color: 'var(--luxury-gold)'}}>AirTravel</h2>
          )}
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2 rounded-lg transition-all duration-200"
            style={{backgroundColor: 'transparent'}}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--secondary)'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <div className={`icon-${isCollapsed ? 'chevron-right' : 'chevron-left'} text-xl`} 
                 style={{color: 'var(--luxury-bronze)'}}></div>
          </button>
        </div>
        
        <nav className="flex-1 px-2 sm:px-3 space-y-1">
          {visibleItems.map(item => (
            <div
              key={item.id}
              className={`sidebar-item ${currentPage === item.id ? 'active' : ''}`}
              onClick={() => onPageChange(item.id)}
            >
              <div className={`icon-${item.icon} text-xl`}></div>
              {!isCollapsed && <span>{item.label}</span>}
            </div>
          ))}
        </nav>
        
        <div className="p-4 text-xs text-center opacity-60" style={{color: 'var(--foreground)'}}>
          {!isCollapsed && '© 2025 AirTravel'}
        </div>
      </aside>
      </>
    );
  } catch (error) {
    console.error('Sidebar component error:', error);
    return null;
  }
}