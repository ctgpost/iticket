function UmrahGroupTicketModule() {
  const [groupTickets, setGroupTickets] = React.useState([]);
  const [showModal, setShowModal] = React.useState(false);
  const [editingTicket, setEditingTicket] = React.useState(null);
  const [formData, setFormData] = React.useState({
    Status: 'Active',
    PaymentStatus: 'Pending',
    PackageType: 'Economy',
    VisaStatus: 'Not Started'
  });
  const [alert, setAlert] = React.useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(null);
  const [seatInput, setSeatInput] = React.useState('');

  React.useEffect(() => {
    loadGroupTickets();
  }, []);

  const loadGroupTickets = async () => {
    try {
      const result = await trickleListObjects('umrah_group_ticket', 100, true).catch(() => ({items: []}));
      setGroupTickets(result.items.map(item => ({id: item.objectId, ...item.objectData})));
    } catch (error) {
      console.error('Error loading group tickets:', error);
      setGroupTickets([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const submitData = {
        ...formData,
        TotalAmount: (formData.TotalSeats || 0) * (formData.PricePerSeat || 0)
      };
      
      if (editingTicket) {
        await trickleUpdateObject('umrah_group_ticket', editingTicket.id, submitData);
        setAlert({type: 'success', message: 'Group ticket updated successfully'});
      } else {
        await trickleCreateObject('umrah_group_ticket', submitData);
        setAlert({type: 'success', message: 'Group ticket created successfully'});
      }
      setShowModal(false);
      setEditingTicket(null);
      setFormData({Status: 'Active', PaymentStatus: 'Pending', PackageType: 'Economy', VisaStatus: 'Not Started'});
      setSeatInput('');
      loadGroupTickets();
    } catch (error) {
      setAlert({type: 'error', message: 'Failed to save group ticket'});
    }
  };

  const handleEdit = (ticket) => {
    setEditingTicket(ticket);
    setFormData(ticket);
    setSeatInput(ticket.SeatNumbers || '');
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    try {
      await trickleDeleteObject('umrah_group_ticket', id);
      setAlert({type: 'success', message: 'Group ticket deleted successfully'});
      setShowDeleteConfirm(null);
      loadGroupTickets();
    } catch (error) {
      setAlert({type: 'error', message: 'Failed to delete group ticket'});
    }
  };

  const handleSeatInput = (value) => {
    setSeatInput(value);
    const seats = value.split(',').map(s => s.trim()).filter(s => s);
    setFormData({...formData, SeatNumbers: value, TotalSeats: seats.length});
  };

  return (
    <div>
      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl md:text-3xl">Umrah Group Ticket Purchase</h1>
        <button onClick={() => {
          setEditingTicket(null);
          setFormData({Status: 'Active', PaymentStatus: 'Pending', PackageType: 'Economy', VisaStatus: 'Not Started'});
          setSeatInput('');
          setShowModal(true);
        }} className="btn-primary">
          <div className="flex items-center gap-2">
            <div className="icon-plus text-lg"></div>
            <span>New Group Booking</span>
          </div>
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4">
        {groupTickets.map(ticket => (
          <div key={ticket.id} className="card">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-lg sm:text-xl font-bold mb-2" style={{color: 'var(--luxury-gold)'}}>{ticket.GroupName}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                  <div>
                    <span className="opacity-70">Leader:</span> <strong>{ticket.GroupLeader}</strong>
                  </div>
                  <div>
                    <span className="opacity-70">Contact:</span> <strong>{ticket.LeaderContact}</strong>
                  </div>
                  <div>
                    <span className="opacity-70">Flight:</span> <strong>{ticket.FlightNumber}</strong>
                  </div>
                  <div>
                    <span className="opacity-70">Airline:</span> <strong>{ticket.AirlineName}</strong>
                  </div>
                  <div>
                    <span className="opacity-70">Route:</span> <strong>{ticket.Route}</strong>
                  </div>
                  <div>
                    <span className="opacity-70">Total Seats:</span> <strong>{ticket.TotalSeats}</strong>
                  </div>
                  <div>
                    <span className="opacity-70">Package:</span> <strong>{ticket.PackageType}</strong>
                  </div>
                  <div>
                    <span className="opacity-70">Status:</span> <strong className={ticket.Status === 'Active' ? 'text-green-600' : 'text-orange-600'}>{ticket.Status}</strong>
                  </div>
                </div>
                <div className="mt-2 sm:mt-3 p-2 sm:p-3 rounded-lg" style={{backgroundColor: 'var(--muted)'}}>
                  <div className="text-xs sm:text-sm opacity-70 mb-1">Seat Numbers:</div>
                  <div className="font-medium text-sm sm:text-base break-all">{ticket.SeatNumbers || 'Not specified'}</div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 sm:gap-3 mt-2 sm:mt-3 text-xs sm:text-sm">
                  <div>
                    <span className="opacity-70">Price/Seat:</span> <strong style={{color: 'var(--luxury-gold)'}}>${ticket.PricePerSeat}</strong>
                  </div>
                  <div>
                    <span className="opacity-70">Total Amount:</span> <strong style={{color: 'var(--luxury-gold)'}}>${ticket.TotalAmount?.toLocaleString()}</strong>
                  </div>
                  <div>
                    <span className="opacity-70">Payment:</span> <strong className={ticket.PaymentStatus === 'Paid' ? 'text-green-600' : 'text-orange-600'}>{ticket.PaymentStatus}</strong>
                  </div>
                </div>
              </div>
              <div className="flex gap-1 sm:gap-2 ml-2 sm:ml-4">
                <button onClick={() => handleEdit(ticket)} className="px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg" style={{backgroundColor: 'var(--luxury-bronze)', color: 'white'}} title="Edit">
                  <div className="icon-edit text-xs sm:text-sm"></div>
                </button>
                <button onClick={() => setShowDeleteConfirm(ticket)} className="px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg" style={{backgroundColor: 'var(--destructive)', color: 'white'}} title="Delete">
                  <div className="icon-trash-2 text-xs sm:text-sm"></div>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={showModal} onClose={() => {
        setShowModal(false);
        setEditingTicket(null);
      }} title={editingTicket ? 'Edit Group Ticket' : 'New Umrah Group Ticket Booking'} size="xl">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <input className="input-field" placeholder="Group Name *" value={formData.GroupName || ''} required onChange={e => setFormData({...formData, GroupName: e.target.value})} />
            <input className="input-field" placeholder="Group Leader Name *" value={formData.GroupLeader || ''} required onChange={e => setFormData({...formData, GroupLeader: e.target.value})} />
            <input className="input-field" placeholder="Leader Contact *" value={formData.LeaderContact || ''} required onChange={e => setFormData({...formData, LeaderContact: e.target.value})} />
            <input className="input-field" placeholder="Flight Number *" value={formData.FlightNumber || ''} required onChange={e => setFormData({...formData, FlightNumber: e.target.value})} />
            <input className="input-field" placeholder="Airline Name *" value={formData.AirlineName || ''} required onChange={e => setFormData({...formData, AirlineName: e.target.value})} />
            <input className="input-field" placeholder="Route (e.g., Dhaka-Jeddah) *" value={formData.Route || ''} required onChange={e => setFormData({...formData, Route: e.target.value})} />
            <input type="datetime-local" className="input-field" placeholder="Departure Date & Time *" value={formData.DepartureDateTime || ''} required onChange={e => setFormData({...formData, DepartureDateTime: e.target.value})} />
            <input type="datetime-local" className="input-field" placeholder="Return Date & Time *" value={formData.ReturnDateTime || ''} required onChange={e => setFormData({...formData, ReturnDateTime: e.target.value})} />
            <textarea className="input-field col-span-2" rows="2" placeholder="Seat Numbers (comma-separated, e.g., 12A, 12B, 12C) *" value={seatInput} required onChange={e => handleSeatInput(e.target.value)}></textarea>
            <div className="input-field col-span-2 bg-gray-50">
              <strong>Total Seats: {formData.TotalSeats || 0}</strong>
            </div>
            <input type="number" className="input-field" placeholder="Price Per Seat *" value={formData.PricePerSeat || ''} required onChange={e => setFormData({...formData, PricePerSeat: parseInt(e.target.value)})} />
            <div className="input-field bg-gray-50">
              <strong>Total Amount: ${((formData.TotalSeats || 0) * (formData.PricePerSeat || 0)).toLocaleString()}</strong>
            </div>
            <input className="input-field" placeholder="Supplier/Agent Name *" value={formData.SupplierName || ''} required onChange={e => setFormData({...formData, SupplierName: e.target.value})} />
            <input className="input-field" placeholder="Supplier Contact" value={formData.SupplierContact || ''} onChange={e => setFormData({...formData, SupplierContact: e.target.value})} />
            <select className="input-field" value={formData.PaymentStatus || 'Pending'} onChange={e => setFormData({...formData, PaymentStatus: e.target.value})}>
              <option value="Pending">Pending</option>
              <option value="Partial">Partial</option>
              <option value="Paid">Paid</option>
            </select>
            <input type="number" className="input-field" placeholder="Paid Amount" value={formData.PaidAmount || ''} onChange={e => setFormData({...formData, PaidAmount: parseInt(e.target.value)})} />
            <select className="input-field" value={formData.PackageType || 'Economy'} onChange={e => setFormData({...formData, PackageType: e.target.value})}>
              <option value="Economy">Economy</option>
              <option value="Business">Business</option>
              <option value="VIP">VIP</option>
            </select>
            <select className="input-field" value={formData.VisaStatus || 'Not Started'} onChange={e => setFormData({...formData, VisaStatus: e.target.value})}>
              <option value="Not Started">Not Started</option>
              <option value="In Process">In Process</option>
              <option value="Completed">Completed</option>
            </select>
            <textarea className="input-field col-span-2" rows="2" placeholder="Hotel Information (Makkah & Madinah)" value={formData.HotelInfo || ''} onChange={e => setFormData({...formData, HotelInfo: e.target.value})}></textarea>
            <textarea className="input-field col-span-2" rows="2" placeholder="Ground Transport Information" value={formData.TransportInfo || ''} onChange={e => setFormData({...formData, TransportInfo: e.target.value})}></textarea>
            <textarea className="input-field col-span-2" rows="2" placeholder="Additional Notes" value={formData.Notes || ''} onChange={e => setFormData({...formData, Notes: e.target.value})}></textarea>
            <select className="input-field" value={formData.Status || 'Active'} onChange={e => setFormData({...formData, Status: e.target.value})}>
              <option value="Active">Active</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
          <button type="submit" className="btn-primary w-full">{editingTicket ? 'Update Group Ticket' : 'Create Group Ticket'}</button>
        </form>
      </Modal>
      
      {showDeleteConfirm && (
        <Modal isOpen={true} onClose={() => setShowDeleteConfirm(null)} title="Confirm Delete" size="sm">
          <div className="mb-6">
            <p>Are you sure you want to delete this group ticket?</p>
            <p className="font-semibold mt-2">{showDeleteConfirm.GroupName}</p>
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