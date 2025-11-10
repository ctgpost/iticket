function CountriesModule() {
  const [countries, setCountries] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [alert, setAlert] = React.useState(null);

  React.useEffect(() => {
    loadCountries();
  }, []);

  const loadCountries = async () => {
    try {
      const purchasesResult = await trickleListObjects('ticket_purchase', 100, true).catch(() => ({items: []}));
      const purchases = purchasesResult.items;
      
      const airportsResult = await trickleListObjects('airport', 100, true).catch(() => ({items: []}));
      const airports = airportsResult.items.map(item => ({
        id: item.objectId,
        ...item.objectData
      }));
      
      const countryTickets = {};
      purchases.forEach(p => {
        const country = p.objectData.Country;
        if (country) {
          if (!countryTickets[country]) {
            countryTickets[country] = {
              totalTickets: 0,
              routes: new Set(),
              airlines: new Set(),
              categories: new Set()
            };
          }
          if (!p.objectData.IsLocked) {
            countryTickets[country].totalTickets += p.objectData.TicketCount || 0;
          }
          if (p.objectData.Route) {
            countryTickets[country].routes.add(p.objectData.Route);
          }
          if (p.objectData.AirlineCode) {
            countryTickets[country].airlines.add(p.objectData.AirlineCode);
          }
          if (p.objectData.TicketCategory) {
            countryTickets[country].categories.add(p.objectData.TicketCategory);
          }
        }
      });
      
      const uniqueCountries = airports.reduce((acc, airport) => {
        if (!acc.find(c => c.CountryName === airport.Country)) {
          const tickets = countryTickets[airport.Country];
          acc.push({
            id: airport.Country,
            CountryName: airport.Country,
            Flag: airport.Flag,
            AvailableTickets: tickets ? tickets.totalTickets : 0,
            PopularRoutes: tickets ? Array.from(tickets.routes).join(', ') : '',
            Airlines: tickets ? Array.from(tickets.airlines).join(', ') : '',
            Categories: tickets ? Array.from(tickets.categories).join(', ') : ''
          });
        }
        return acc;
      }, []);
      
      const filteredCountries = uniqueCountries.filter(c => c.AvailableTickets > 0);
      
      setCountries(filteredCountries);
    } catch (error) {
      console.error('Error loading countries:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const handleCountryClick = (country) => {
    if (country.AvailableTickets > 0) {
      window.dashboardNavigation && window.dashboardNavigation('purchase');
    }
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div>
      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 sm:mb-6">
        <div>
          <h1 className="text-xl sm:text-2xl md:text-3xl">Countries with Available Tickets</h1>
          <p className="text-sm opacity-70 mt-1">Auto-updated from ticket purchases</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {countries.map(country => (
          <div key={country.id} className="card relative cursor-pointer hover:shadow-xl transition-shadow" onClick={() => handleCountryClick(country)}>
            <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">{country.Flag}</div>
            <h3 className="text-lg sm:text-xl font-bold mb-2">{country.CountryName}</h3>
            <div className="mb-3 p-2 sm:p-3 rounded-lg" style={{backgroundColor: 'var(--muted)'}}>
              <p className="text-base sm:text-lg font-bold mb-1" style={{color: 'var(--luxury-gold)'}}>
                <div className="icon-ticket text-base sm:text-lg inline-block mr-2"></div>
                {country.AvailableTickets} tickets available
              </p>
              {country.Airlines && (
                <p className="text-xs sm:text-sm opacity-70 mt-1" style={{color: 'var(--foreground)'}}>
                  <strong>Airlines:</strong> {country.Airlines}
                </p>
              )}
              {country.Categories && (
                <p className="text-xs sm:text-sm opacity-70 mt-1" style={{color: 'var(--foreground)'}}>
                  <strong>Classes:</strong> {country.Categories}
                </p>
              )}
            </div>
            {country.PopularRoutes && (
              <p className="text-xs sm:text-sm opacity-70" style={{color: 'var(--foreground)'}}>
                <strong>Routes:</strong> {country.PopularRoutes}
              </p>
            )}
            {country.AvailableTickets > 0 && (
              <div className="mt-3 flex items-center justify-center gap-2 text-sm font-medium" style={{color: 'var(--luxury-gold)'}}>
                <span>View Purchase Details</span>
                <div className="icon-arrow-right text-sm"></div>
              </div>
            )}
          </div>
        ))}
      </div>


    </div>
  );
}