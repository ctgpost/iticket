function CountriesModule() {
  const [countries, setCountries] = React.useState([]);
  const [selectedCountry, setSelectedCountry] = React.useState(null);

  React.useEffect(() => {
    loadCountries();
  }, []);

  const loadCountries = async () => {
    const data = [
      { id: 1, name: 'Saudi Arabia', flag: '🇸🇦', tickets: 45 },
      { id: 2, name: 'UAE', flag: '🇦🇪', tickets: 38 },
      { id: 3, name: 'Qatar', flag: '🇶🇦', tickets: 22 },
      { id: 4, name: 'Kuwait', flag: '🇰🇼', tickets: 18 },
      { id: 5, name: 'Bahrain', flag: '🇧🇭', tickets: 15 },
      { id: 6, name: 'Oman', flag: '🇴🇲', tickets: 12 },
    ];
    setCountries(data);
  };

  return (
    <div>
      <h1 className="text-3xl mb-6">Middle East Countries</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {countries.map(country => (
          <div key={country.id} className="card cursor-pointer" onClick={() => setSelectedCountry(country)}>
            <div className="text-5xl mb-3">{country.flag}</div>
            <h3 className="text-xl font-bold mb-2">{country.name}</h3>
            <p style={{color: 'var(--text-secondary)'}}>
              {country.tickets} tickets available
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<CountriesModule />);