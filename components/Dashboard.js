function Dashboard({ currentPage, userRole }) {
  try {
    const renderPage = () => {
      switch(currentPage) {
        case 'dashboard':
          return <DashboardHome userRole={userRole} />;
        case 'countries':
          return <CountriesModule />;
        case 'purchase':
          return <PurchaseModule />;
        case 'umrah-group-ticket':
          return <UmrahGroupTicketModule />;
        case 'booking':
          return <BookingModule />;
        case 'umrah':
          return <UmrahModule />;
        case 'reports':
          return <ReportsModule />;
        case 'users':
          return <UsersModule />;
        case 'settings':
          return <SettingsModule />;
        default:
          return <DashboardHome userRole={userRole} />;
      }
    };

    return (
      <div data-name="dashboard" data-file="components/Dashboard.js">
        {renderPage()}
      </div>
    );
  } catch (error) {
    console.error('Dashboard component error:', error);
    return null;
  }
}

function DashboardHome({ userRole }) {
  const [stats, setStats] = React.useState([]);
  const [recentBookings, setRecentBookings] = React.useState([]);
  
  React.useEffect(() => {
    loadDashboardStats();
  }, []);
  
  const loadDashboardStats = async () => {
    try {
      const bookingsResult = await trickleListObjects('booking', 100, true).catch(() => ({items: []}));
      const purchasesResult = await trickleListObjects('ticket_purchase', 100, true).catch(() => ({items: []}));
      const umrahPackagesResult = await trickleListObjects('umrah_package', 100, true).catch(() => ({items: []}));
      const umrahNonPackagesResult = await trickleListObjects('umrah_non_package', 100, true).catch(() => ({items: []}));
      const umrahGroupTicketsResult = await trickleListObjects('umrah_group_ticket', 100, true).catch(() => ({items: []}));
      
      const bookings = bookingsResult.items;
      const purchases = purchasesResult.items;
      const umrahGroupTickets = umrahGroupTicketsResult.items;
      const umrahTotal = umrahPackagesResult.items.length + umrahNonPackagesResult.items.length;
      const totalGroupSeats = umrahGroupTickets.reduce((sum, item) => sum + (item.objectData.TotalSeats || 0), 0);
      
      const totalRevenue = bookings.reduce((sum, item) => sum + (item.objectData.Amount || 0), 0);
      const activePurchases = purchases.filter(p => !p.objectData.IsLocked);
      const totalTickets = activePurchases.reduce((sum, p) => sum + (p.objectData.TicketCount || 0), 0);
      
      const data = [
        { id: 1, title: 'Total Bookings', value: bookings.length, icon: 'calendar-check', color: 'var(--luxury-gold)', link: 'booking' },
        { id: 2, title: 'Revenue', value: `$${totalRevenue.toLocaleString()}`, icon: 'dollar-sign', color: 'var(--cream-600)', link: 'reports' },
        { id: 3, title: 'Active Tickets', value: totalTickets, icon: 'ticket', color: 'var(--luxury-bronze)', link: 'purchase' },
        { id: 4, title: 'Group Seats', value: totalGroupSeats, icon: 'users', color: 'var(--cream-700)', link: 'umrah-group-ticket' },
      ];
      setStats(data);
      
      setRecentBookings(bookings.slice(0, 5).map(item => ({
        id: item.objectId,
        ...item.objectData
      })));
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    }
  };

  return (
    <div>
      <h1 className="text-xl sm:text-2xl md:text-3xl mb-4 sm:mb-6">Dashboard Overview</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
        {stats.map((stat, index) => (
          <div 
            key={stat.id} 
            className="card animate-luxury-fade cursor-pointer"
            style={{animationDelay: `${index * 0.1}s`}}
            onClick={() => window.dashboardNavigation && window.dashboardNavigation(stat.link)}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-8px) scale(1.02)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center" 
                   style={{background: `linear-gradient(135deg, ${stat.color}30, ${stat.color}10)`}}>
                <div className={`icon-${stat.icon} text-2xl`} style={{color: stat.color}}></div>
              </div>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold mb-1" style={{color: 'var(--foreground)'}}>{stat.value}</h3>
            <p className="text-xs sm:text-sm opacity-70" style={{color: 'var(--foreground)'}}>{stat.title}</p>
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="card">
          <h2 className="text-lg sm:text-xl mb-4">Recent Bookings</h2>
          <div className="space-y-3">
            {recentBookings.length > 0 ? recentBookings.map(booking => (
              <div key={booking.id} className="flex items-center justify-between p-3 rounded-lg transition-all duration-200 cursor-pointer" 
                   style={{backgroundColor: 'var(--muted)'}}
                   onMouseEnter={(e) => {
                     e.currentTarget.style.backgroundColor = 'var(--accent)';
                     e.currentTarget.style.transform = 'translateX(4px)';
                   }}
                   onMouseLeave={(e) => {
                     e.currentTarget.style.backgroundColor = 'var(--muted)';
                     e.currentTarget.style.transform = 'translateX(0)';
                   }}>
                <div>
                  <div className="font-medium" style={{color: 'var(--foreground)'}}>{booking.BookingNumber}</div>
                  <div className="text-sm opacity-70" style={{color: 'var(--foreground)'}}>{booking.Destination}</div>
                </div>
                <div className="text-right">
                  <div className="font-medium" style={{color: 'var(--luxury-gold)'}}>${booking.Amount}</div>
                  <div className="text-sm opacity-70" style={{color: 'var(--foreground)'}}>{booking.Status}</div>
                </div>
              </div>
            )) : (
              <div className="text-center py-4 opacity-70">No recent bookings</div>
            )}
          </div>
        </div>
        
        <div className="card">
          <h2 className="text-lg sm:text-xl mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button className="btn-primary flex items-center justify-center gap-2" onClick={() => window.dashboardNavigation && window.dashboardNavigation('booking')}>
              <div className="icon-plus text-lg"></div>
              <span>New Booking</span>
            </button>
            <button className="btn-primary flex items-center justify-center gap-2" onClick={() => window.dashboardNavigation && window.dashboardNavigation('reports')}>
              <div className="icon-search text-lg"></div>
              <span>View Reports</span>
            </button>
            {userRole === 'admin' && (
              <>
                <button className="btn-primary flex items-center justify-center gap-2" onClick={() => window.dashboardNavigation && window.dashboardNavigation('purchase')}>
                  <div className="icon-shopping-cart text-lg"></div>
                  <span>Buy Tickets</span>
                </button>
                <button className="btn-primary flex items-center justify-center gap-2" onClick={() => window.dashboardNavigation && window.dashboardNavigation('umrah')}>
                  <div className="icon-user text-lg"></div>
                  <span>Add Pilgrim</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}