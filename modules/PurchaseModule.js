function PurchaseModule() {
  const [purchases, setPurchases] = React.useState([]);
  const [countries, setCountries] = React.useState([]);
  const [airports, setAirports] = React.useState([]);
  const [airlines, setAirlines] = React.useState([]);
  const [showModal, setShowModal] = React.useState(false);
  const [editingPurchase, setEditingPurchase] = React.useState(null);
  const [formData, setFormData] = React.useState({
    PurchaseDate: new Date().toISOString().slice(0, 16),
    IsLocked: false,
    VariantCount: 1,
    TicketCategory: 'Economy'
  });
  const [variants, setVariants] = React.useState([]);
  const [alert, setAlert] = React.useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(null);

  const popularRoutes = [
    'DAC-DXB (Dhaka-Dubai)',
    'CGP-DXB (Chattogram-Dubai)',
    'DAC-DOH (Dhaka-Doha)',
    'CGP-DOH (Chattogram-Doha)',
    'DAC-JED (Dhaka-Jeddah)',
    'CGP-JED (Chattogram-Jeddah)',
    'DAC-MED (Dhaka-Madinah)',
    'DAC-AUH (Dhaka-Abu Dhabi)',
    'DAC-MCT (Dhaka-Muscat)',
    'DAC-KWI (Dhaka-Kuwait)',
    'DAC-BAH (Dhaka-Bahrain)',
    'DAC-SIN (Dhaka-Singapore)',
    'DAC-KUL (Dhaka-Kuala Lumpur)',
    'DAC-BKK (Dhaka-Bangkok)',
    'CGP-SIN (Chattogram-Singapore)',
    'DXB-JED (Dubai-Jeddah)',
    'DOH-JED (Doha-Jeddah)',
    'AUH-JED (Abu Dhabi-Jeddah)',
    'JED-MED (Jeddah-Madinah)',
    'DAC-DEL (Dhaka-Delhi)',
    'DAC-BOM (Dhaka-Mumbai)',
    'DAC-KHI (Dhaka-Karachi)',
    'DAC-CCU (Dhaka-Kolkata)',
    'DAC-PEK (Dhaka-Beijing)',
    'DAC-HKG (Dhaka-Hong Kong)'
  ];

  React.useEffect(() => {
    loadPurchases();
    loadCountries();
    loadAirports();
    loadAirlines();
    const interval = setInterval(() => {
      loadPurchases();
      loadCountries();
      loadAirports();
      loadAirlines();
    }, 30000);
    return () => clearInterval(interval);
  }, []);
  
  const loadCountries = async () => {
    try {
      const result = await trickleListObjects('country', 100, true).catch(() => ({items: []}));
      setCountries(result.items.map(item => ({
        id: item.objectId,
        ...item.objectData
      })));
    } catch (error) {
      console.error('Error loading countries:', error);
    }
  };

  const loadAirports = async () => {
    try {
      const result = await trickleListObjects('airport', 100, true).catch(() => ({items: []}));
      setAirports(result.items.map(item => ({
        id: item.objectId,
        ...item.objectData
      })));
    } catch (error) {
      console.error('Error loading airports:', error);
    }
  };

  const loadAirlines = async () => {
    try {
      const result = await trickleListObjects('airline', 100, true).catch(() => ({items: []}));
      setAirlines(result.items.map(item => ({
        id: item.objectId,
        ...item.objectData
      })));
    } catch (error) {
      console.error('Error loading airlines:', error);
    }
  };

  const loadPurchases = async () => {
    try {
      const result = await trickleListObjects('ticket_purchase', 100, true).catch(() => ({items: []}));
      setPurchases(result.items.map(item => ({id: item.objectId, ...item.objectData, createdAt: item.createdAt})));
    } catch (error) {
      console.error('Error loading purchases:', error);
      setPurchases([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingPurchase) {
        await trickleUpdateObject('ticket_purchase', editingPurchase.id, formData);
        setAlert({type: 'success', message: 'Purchase updated successfully'});
      } else {
        const variantCount = parseInt(formData.VariantCount) || 1;
        const baseData = {...formData};
        delete baseData.VariantCount;
        
        for (let i = 0; i < variantCount; i++) {
          const variantData = {
            ...baseData,
            PurchaseNumber: `${baseData.PurchaseNumber}-V${i + 1}`,
            VariantId: `${Date.now()}-${i}`,
            VariantIndex: i + 1,
            TotalVariants: variantCount
          };
          await trickleCreateObject('ticket_purchase', variantData);
        }
        
        if (formData.Country) {
          const country = countries.find(c => c.CountryName === formData.Country);
          if (country) {
            const totalTickets = parseInt(formData.TicketCount) || 0;
            const newAvailable = (country.AvailableTickets || 0) + (totalTickets * variantCount);
            await trickleUpdateObject('country', country.id, {
              AvailableTickets: newAvailable
            });
          }
        }
        
        setAlert({type: 'success', message: `${variantCount} variant(s) created successfully`});
      }
      setShowModal(false);
      setEditingPurchase(null);
      setFormData({PurchaseDate: new Date().toISOString().slice(0, 16), IsLocked: false, VariantCount: 1});
      loadPurchases();
      loadCountries();
    } catch (error) {
      setAlert({type: 'error', message: 'Failed to save purchase'});
    }
  };

  const handleEdit = (purchase) => {
    setEditingPurchase(purchase);
    setFormData({
      PurchaseNumber: purchase.PurchaseNumber,
      AgentName: purchase.AgentName,
      AirlineCode: purchase.AirlineCode || '',
      Country: purchase.Country || '',
      TicketCount: purchase.TicketCount,
      TicketCategory: purchase.TicketCategory || 'Economy',
      TotalCost: purchase.TotalCost,
      Route: purchase.Route,
      PurchaseDate: purchase.PurchaseDate,
      SupplierContact: purchase.SupplierContact || '',
      PaymentMethod: purchase.PaymentMethod || 'Bank Transfer',
      PaymentStatus: purchase.PaymentStatus || 'Paid',
      Notes: purchase.Notes || '',
      IsLocked: purchase.IsLocked
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    try {
      await trickleDeleteObject('ticket_purchase', id);
      setAlert({type: 'success', message: 'Purchase deleted successfully'});
      setShowDeleteConfirm(null);
      loadPurchases();
    } catch (error) {
      setAlert({type: 'error', message: 'Failed to delete purchase'});
    }
  };

  const toggleLock = async (id, isLocked) => {
    await trickleUpdateObject('ticket_purchase', id, {IsLocked: !isLocked});
    setAlert({type: 'success', message: isLocked ? 'Purchase unlocked' : 'Purchase locked'});
    loadPurchases();
  };

  return (
    <div>
      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl md:text-3xl">Ticket Purchase</h1>
        <button onClick={() => {
          setEditingPurchase(null);
          setFormData({PurchaseDate: new Date().toISOString().slice(0, 16), IsLocked: false});
          setShowModal(true);
        }} className="btn-primary">
          <div className="flex items-center gap-2">
            <div className="icon-plus text-lg"></div>
            <span>New Purchase</span>
          </div>
        </button>
      </div>
      <div className="card overflow-x-auto -mx-4 sm:mx-0">
        <table className="w-full min-w-[1000px]">
          <thead>
            <tr className="border-b" style={{borderColor: 'var(--border)'}}>
              <th className="text-left py-3 px-4">Purchase#</th>
              <th className="text-left py-3 px-4">Agent</th>
              <th className="text-left py-3 px-4">Airline</th>
              <th className="text-left py-3 px-4">Category</th>
              <th className="text-left py-3 px-4">Route</th>
              <th className="text-left py-3 px-4">Tickets</th>
              <th className="text-left py-3 px-4">Cost</th>
              <th className="text-left py-3 px-4">Date</th>
              <th className="text-left py-3 px-4">Status</th>
              <th className="text-left py-3 px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {purchases.map(p => (
              <tr key={p.id} className="border-b" style={{borderColor: 'var(--border)'}}>
                <td className="py-3 px-4">
                  {p.PurchaseNumber}
                  {p.VariantIndex && (
                    <span className="ml-2 text-xs px-2 py-1 rounded" style={{backgroundColor: 'var(--luxury-gold)', color: 'white'}}>
                      V{p.VariantIndex}/{p.TotalVariants}
                    </span>
                  )}
                </td>
                <td className="py-3 px-4">{p.AgentName}</td>
                <td className="py-3 px-4">{p.AirlineCode || '-'}</td>
                <td className="py-3 px-4">
                  <span className="text-xs px-2 py-1 rounded" style={{
                    backgroundColor: p.TicketCategory === 'Business' || p.TicketCategory === 'First Class' ? 'var(--luxury-gold)' : 'var(--cream-400)',
                    color: p.TicketCategory === 'Business' || p.TicketCategory === 'First Class' ? 'white' : 'var(--foreground)'
                  }}>
                    {p.TicketCategory || 'Economy'}
                  </span>
                </td>
                <td className="py-3 px-4">{p.Route}</td>
                <td className="py-3 px-4">{p.TicketCount}</td>
                <td className="py-3 px-4">${p.TotalCost?.toLocaleString()}</td>
                <td className="py-3 px-4">{new Date(p.PurchaseDate).toLocaleDateString()}</td>
                <td className="py-3 px-4">
                  {p.IsLocked ? <span className="text-red-600">🔒 Locked</span> : <span className="text-green-600">✓ Active</span>}
                </td>
                <td className="py-3 px-4">
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(p)} className="px-3 py-1 rounded text-sm" style={{backgroundColor: 'var(--luxury-bronze)', color: 'white'}} title="Edit">
                      <div className="icon-edit text-sm"></div>
                    </button>
                    <button onClick={() => toggleLock(p.id, p.IsLocked)} className="px-3 py-1 rounded text-sm" style={{backgroundColor: p.IsLocked ? 'var(--cream-600)' : 'var(--luxury-gold)', color: 'white'}} title={p.IsLocked ? 'Unlock' : 'Lock'}>
                      <div className={`icon-${p.IsLocked ? 'unlock' : 'lock'} text-sm`}></div>
                    </button>
                    <button onClick={() => setShowDeleteConfirm(p)} className="px-3 py-1 rounded text-sm" style={{backgroundColor: 'var(--destructive)', color: 'white'}} title="Delete">
                      <div className="icon-trash-2 text-sm"></div>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal isOpen={showModal} onClose={() => {
        setShowModal(false);
        setEditingPurchase(null);
      }} title={editingPurchase ? 'Edit Purchase' : 'New Ticket Purchase'} size="xl">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4">
            <input className="input-field" placeholder="Purchase Number *" value={formData.PurchaseNumber || ''} required onChange={e => setFormData({...formData, PurchaseNumber: e.target.value})} />
            <input className="input-field" placeholder="Agent/Supplier Name *" value={formData.AgentName || ''} required onChange={e => setFormData({...formData, AgentName: e.target.value})} />
            
            <select className="input-field" value={formData.AirlineCode || ''} onChange={e => {
              const selected = airlines.find(a => a.AirlineCode === e.target.value);
              setFormData({
                ...formData, 
                AirlineCode: e.target.value,
                Country: selected ? selected.Country : formData.Country
              });
            }}>
              <option value="">Select Airline *</option>
              {airlines.map(a => (
                <option key={a.id} value={a.AirlineCode}>
                  {a.AirlineCode} - {a.AirlineName} ({a.Country})
                </option>
              ))}
            </select>
            
            <select className="input-field" value={formData.Country || ''} onChange={e => setFormData({...formData, Country: e.target.value})}>
              <option value="">Select Destination Country</option>
              {airports.reduce((acc, airport) => {
                if (!acc.find(c => c.country === airport.Country)) {
                  acc.push({country: airport.Country, flag: airport.Flag});
                }
                return acc;
              }, []).map((c, idx) => (
                <option key={idx} value={c.country}>{c.flag} {c.country}</option>
              ))}
            </select>
            
            <select className="input-field" value={formData.Route || ''} required onChange={e => setFormData({...formData, Route: e.target.value})}>
              <option value="">Select Route *</option>
              {popularRoutes.map((route, idx) => (
                <option key={idx} value={route.split(' ')[0]}>{route}</option>
              ))}
            </select>
            
            <select className="input-field" value={formData.TicketCategory || 'Economy'} onChange={e => setFormData({...formData, TicketCategory: e.target.value})}>
              <option value="Economy">Economy Class</option>
              <option value="Premium Economy">Premium Economy</option>
              <option value="Business">Business Class</option>
              <option value="First Class">First Class</option>
              <option value="Charter">Charter Flight</option>
            </select>
            
            <input type="number" className="input-field" placeholder="Number of Tickets *" value={formData.TicketCount || ''} required onChange={e => setFormData({...formData, TicketCount: parseInt(e.target.value)})} />
            <input type="number" className="input-field" placeholder="Total Cost ($) *" value={formData.TotalCost || ''} required onChange={e => setFormData({...formData, TotalCost: parseInt(e.target.value)})} />
            <input type="datetime-local" className="input-field" value={formData.PurchaseDate || ''} required onChange={e => setFormData({...formData, PurchaseDate: e.target.value})} />
            <input className="input-field" placeholder="Supplier Contact" value={formData.SupplierContact || ''} onChange={e => setFormData({...formData, SupplierContact: e.target.value})} />
            <select className="input-field" value={formData.PaymentMethod || 'Bank Transfer'} onChange={e => setFormData({...formData, PaymentMethod: e.target.value})}>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Credit Card">Credit Card</option>
              <option value="Cash">Cash</option>
              <option value="Cheque">Cheque</option>
            </select>
            <select className="input-field" value={formData.PaymentStatus || 'Paid'} onChange={e => setFormData({...formData, PaymentStatus: e.target.value})}>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Partial">Partial</option>
            </select>
            {!editingPurchase && (
              <input type="number" min="1" max="50" className="input-field" placeholder="Number of Variants *" value={formData.VariantCount || 1} onChange={e => setFormData({...formData, VariantCount: parseInt(e.target.value)})} />
            )}
            <textarea className="input-field col-span-1 sm:col-span-2" rows="3" placeholder="Additional Notes (Purchase terms, conditions, etc.)" value={formData.Notes || ''} onChange={e => setFormData({...formData, Notes: e.target.value})}></textarea>
          </div>
          <div className="p-3 sm:p-4 rounded-lg mb-4" style={{backgroundColor: 'var(--muted)'}}>
            <h3 className="font-semibold mb-2 text-sm sm:text-base">Wholesale Purchase Information:</h3>
            <ul className="text-xs sm:text-sm space-y-1 opacity-80">
              <li>✓ Bulk ticket purchases from authorized airlines/agents</li>
              <li>✓ Competitive wholesale rates for travel agencies</li>
              <li>✓ Multiple payment methods supported</li>
              <li>✓ Create variants for easy inventory management</li>
            </ul>
          </div>
          <button type="submit" className="btn-primary w-full">{editingPurchase ? 'Update Purchase' : 'Create Purchase'}</button>
        </form>
      </Modal>
      
      {showDeleteConfirm && (
        <Modal isOpen={true} onClose={() => setShowDeleteConfirm(null)} title="Confirm Delete" size="sm">
          <div className="mb-6">
            <p>Are you sure you want to delete this purchase?</p>
            <p className="font-semibold mt-2">{showDeleteConfirm.PurchaseNumber} - {showDeleteConfirm.AgentName}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowDeleteConfirm(null)} className="flex-1 px-4 py-2 rounded-lg" style={{backgroundColor: 'var(--secondary)'}}>Cancel</button>
            <button onClick={() => handleDelete(showDeleteConfirm.id)} className="flex-1 px-4 py-2 rounded-lg text-white" style={{backgroundColor: 'var(--destructive)'}}>Delete</button>
          </div>
        </Modal>
      )}
    </div>
  );
}