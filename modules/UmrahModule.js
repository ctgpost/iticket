function UmrahModule() {
  const [tab, setTab] = React.useState('package');
  const [packages, setPackages] = React.useState([]);
  const [nonPackages, setNonPackages] = React.useState([]);
  const [groupTickets, setGroupTickets] = React.useState([]);
  const [showModal, setShowModal] = React.useState(false);
  const [editingRecord, setEditingRecord] = React.useState(null);
  const [formData, setFormData] = React.useState({});
  const [alert, setAlert] = React.useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(null);

  React.useEffect(() => {
    loadData();
    loadGroupTickets();
  }, [tab]);
  
  const loadGroupTickets = async () => {
    try {
      const result = await trickleListObjects('umrah_group_ticket', 100, true).catch(() => ({items: []}));
      setGroupTickets(result.items.map(item => ({id: item.objectId, ...item.objectData})));
    } catch (error) {
      console.error('Error loading group tickets:', error);
    }
  };

  const loadData = async () => {
    try {
      if (tab === 'package') {
        const result = await trickleListObjects('umrah_package', 50, true).catch(() => ({items: []}));
        setPackages(result.items.map(item => ({id: item.objectId, ...item.objectData})));
      } else {
        const result = await trickleListObjects('umrah_non_package', 50, true).catch(() => ({items: []}));
        setNonPackages(result.items.map(item => ({id: item.objectId, ...item.objectData})));
      }
    } catch (error) {
      console.error('Error loading Umrah data:', error);
      if (tab === 'package') {
        setPackages([]);
      } else {
        setNonPackages([]);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const type = tab === 'package' ? 'umrah_package' : 'umrah_non_package';
      const data = tab === 'non-package' ? {
        ...formData,
        Balance: formData.TotalAmount - formData.PaidAmount
      } : formData;
      
      if (editingRecord) {
        await trickleUpdateObject(type, editingRecord.id, data);
        setAlert({type: 'success', message: 'Record updated successfully'});
      } else {
        await trickleCreateObject(type, data);
        setAlert({type: 'success', message: 'Record created successfully'});
      }
      setShowModal(false);
      setEditingRecord(null);
      loadData();
      setFormData({});
    } catch (error) {
      setAlert({type: 'error', message: 'Failed to save record'});
    }
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    setFormData(record);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    try {
      const type = tab === 'package' ? 'umrah_package' : 'umrah_non_package';
      await trickleDeleteObject(type, id);
      setAlert({type: 'success', message: 'Record deleted successfully'});
      setShowDeleteConfirm(null);
      loadData();
    } catch (error) {
      setAlert({type: 'error', message: 'Failed to delete record'});
    }
  };

  return (
    <div>
      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl md:text-3xl">Umrah Module</h1>
        <button onClick={() => {
          setEditingRecord(null);
          setFormData({});
          setShowModal(true);
        }} className="btn-primary">New Entry</button>
      </div>
      <div className="flex gap-2 mb-4 sm:mb-6">
        <button onClick={() => setTab('package')} className={`flex-1 sm:flex-none px-4 sm:px-6 py-2 rounded-lg text-sm sm:text-base ${tab === 'package' ? 'btn-primary' : ''}`} style={{backgroundColor: tab === 'package' ? '' : 'var(--secondary)'}}>Package</button>
        <button onClick={() => setTab('non-package')} className={`flex-1 sm:flex-none px-4 sm:px-6 py-2 rounded-lg text-sm sm:text-base ${tab === 'non-package' ? 'btn-primary' : ''}`} style={{backgroundColor: tab === 'non-package' ? '' : 'var(--secondary)'}}>Non-Package</button>
      </div>
      {tab === 'package' ? (
        <div className="card overflow-x-auto -mx-4 sm:mx-0">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-b" style={{borderColor: 'var(--border)'}}>
                <th className="text-left py-3 px-4">Pilgrim</th>
                <th className="text-left py-3 px-4">PNR</th>
                <th className="text-left py-3 px-4">Flight</th>
                <th className="text-left py-3 px-4">Departure</th>
                <th className="text-left py-3 px-4">Agency</th>
                <th className="text-left py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {packages.map(p => (
                <tr key={p.id} className="border-b" style={{borderColor: 'var(--border)'}}>
                  <td className="py-3 px-4">{p.PilgrimName}</td>
                  <td className="py-3 px-4">{p.PNR}</td>
                  <td className="py-3 px-4">{p.FlightAirline}</td>
                  <td className="py-3 px-4">{new Date(p.DepartureDate).toLocaleDateString()}</td>
                  <td className="py-3 px-4">{p.ReferenceAgency}</td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(p)} className="px-3 py-1 rounded text-sm" style={{backgroundColor: 'var(--luxury-bronze)', color: 'white'}}>
                        <div className="icon-edit text-sm"></div>
                      </button>
                      <button onClick={() => setShowDeleteConfirm(p)} className="px-3 py-1 rounded text-sm" style={{backgroundColor: 'var(--destructive)', color: 'white'}}>
                        <div className="icon-trash-2 text-sm"></div>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card overflow-x-auto -mx-4 sm:mx-0">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="border-b" style={{borderColor: 'var(--border)'}}>
                <th className="text-left py-3 px-4">Pilgrim</th>
                <th className="text-left py-3 px-4">Total</th>
                <th className="text-left py-3 px-4">Paid</th>
                <th className="text-left py-3 px-4">Balance</th>
                <th className="text-left py-3 px-4">Departure</th>
                <th className="text-left py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {nonPackages.map(np => (
                <tr key={np.id} className="border-b" style={{borderColor: 'var(--border)'}}>
                  <td className="py-3 px-4">{np.PilgrimName}</td>
                  <td className="py-3 px-4">${np.TotalAmount}</td>
                  <td className="py-3 px-4">${np.PaidAmount}</td>
                  <td className="py-3 px-4" style={{color: np.Balance > 0 ? 'var(--destructive)' : 'var(--luxury-gold)'}}>${np.Balance}</td>
                  <td className="py-3 px-4">{new Date(np.DepartureDateTime).toLocaleDateString()}</td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <button onClick={() => handleEdit(np)} className="px-3 py-1 rounded text-sm" style={{backgroundColor: 'var(--luxury-bronze)', color: 'white'}}>
                        <div className="icon-edit text-sm"></div>
                      </button>
                      <button onClick={() => setShowDeleteConfirm(np)} className="px-3 py-1 rounded text-sm" style={{backgroundColor: 'var(--destructive)', color: 'white'}}>
                        <div className="icon-trash-2 text-sm"></div>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Modal isOpen={showModal} onClose={() => {
        setShowModal(false);
        setEditingRecord(null);
      }} title={`${editingRecord ? 'Edit' : 'New'} ${tab === 'package' ? 'Package' : 'Non-Package'} Entry`} size="lg">
        <form onSubmit={handleSubmit}>
          {tab === 'package' ? (
            <div className="grid grid-cols-2 gap-4 mb-4">
              <select className="input-field col-span-2" value={formData.GroupTicketId || ''} onChange={e => {
                const selected = groupTickets.find(g => g.id === e.target.value);
                if (selected) {
                  setFormData({
                    ...formData,
                    GroupTicketId: selected.id,
                    FlightAirline: `${selected.FlightNumber} - ${selected.AirlineName}`,
                    DepartureDate: selected.DepartureDateTime,
                    ReturnDate: selected.ReturnDateTime,
                    ReferenceAgency: selected.GroupName
                  });
                } else {
                  setFormData({...formData, GroupTicketId: ''});
                }
              }}>
                <option value="">Select Umrah Group (Optional)</option>
                {groupTickets.filter(g => g.Status === 'Active').map(g => (
                  <option key={g.id} value={g.id}>{g.GroupName} - {g.TotalSeats} seats ({g.Route})</option>
                ))}
              </select>
              <input className="input-field" placeholder="Pilgrim Name" value={formData.PilgrimName || ''} required onChange={e => setFormData({...formData, PilgrimName: e.target.value})} />
              <input className="input-field" placeholder="PNR" value={formData.PNR || ''} required onChange={e => setFormData({...formData, PNR: e.target.value})} />
              <input className="input-field" placeholder="Passport Number" value={formData.PassportNumber || ''} required onChange={e => setFormData({...formData, PassportNumber: e.target.value})} />
              <input className="input-field" placeholder="Flight & Airline" value={formData.FlightAirline || ''} required onChange={e => setFormData({...formData, FlightAirline: e.target.value})} />
              <input type="datetime-local" className="input-field" value={formData.DepartureDate || ''} required onChange={e => setFormData({...formData, DepartureDate: e.target.value})} />
              <input type="datetime-local" className="input-field" value={formData.ReturnDate || ''} required onChange={e => setFormData({...formData, ReturnDate: e.target.value})} />
              <input className="input-field" placeholder="Approver Name" value={formData.ApproverName || ''} onChange={e => setFormData({...formData, ApproverName: e.target.value})} />
              <input className="input-field" placeholder="Reference Agency" value={formData.ReferenceAgency || ''} onChange={e => setFormData({...formData, ReferenceAgency: e.target.value})} />
              <input className="input-field" placeholder="Emergency Contact" value={formData.EmergencyContact || ''} onChange={e => setFormData({...formData, EmergencyContact: e.target.value})} />
              <input className="input-field" placeholder="Mobile Number" value={formData.MobileNumber || ''} onChange={e => setFormData({...formData, MobileNumber: e.target.value})} />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 mb-4">
              <select className="input-field col-span-2" value={formData.GroupTicketId || ''} onChange={e => {
                const selected = groupTickets.find(g => g.id === e.target.value);
                if (selected) {
                  setFormData({
                    ...formData,
                    GroupTicketId: selected.id,
                    DepartureDateTime: selected.DepartureDateTime,
                    ReturnDate: selected.ReturnDateTime
                  });
                } else {
                  setFormData({...formData, GroupTicketId: ''});
                }
              }}>
                <option value="">Select Umrah Group (Optional)</option>
                {groupTickets.filter(g => g.Status === 'Active').map(g => (
                  <option key={g.id} value={g.id}>{g.GroupName} - {g.TotalSeats} seats ({g.Route})</option>
                ))}
              </select>
              <input className="input-field" placeholder="Pilgrim Name" required onChange={e => setFormData({...formData, PilgrimName: e.target.value})} />
              <input className="input-field" placeholder="Passport Number" required onChange={e => setFormData({...formData, PassportNumber: e.target.value})} />
              <input type="datetime-local" className="input-field" required onChange={e => setFormData({...formData, DepartureDateTime: e.target.value})} />
              <input type="datetime-local" className="input-field" required onChange={e => setFormData({...formData, ReturnDate: e.target.value})} />
              <input className="input-field" placeholder="Recorder Name" onChange={e => setFormData({...formData, RecorderName: e.target.value})} />
              <input type="number" className="input-field" placeholder="Total Amount" required onChange={e => setFormData({...formData, TotalAmount: parseInt(e.target.value)})} />
              <input type="number" className="input-field" placeholder="Paid Amount" required onChange={e => setFormData({...formData, PaidAmount: parseInt(e.target.value)})} />
              <input type="datetime-local" className="input-field" onChange={e => setFormData({...formData, LastPaymentDate: e.target.value})} />
              <textarea className="input-field col-span-2" placeholder="Comments" onChange={e => setFormData({...formData, Comments: e.target.value})}></textarea>
            </div>
          )}
          <button type="submit" className="btn-primary w-full">{editingRecord ? 'Update Entry' : 'Create Entry'}</button>
        </form>
      </Modal>
      
      {showDeleteConfirm && (
        <Modal isOpen={true} onClose={() => setShowDeleteConfirm(null)} title="Confirm Delete" size="sm">
          <div className="mb-6">
            <p>Are you sure you want to delete this record?</p>
            <p className="font-semibold mt-2">{showDeleteConfirm.PilgrimName}</p>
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