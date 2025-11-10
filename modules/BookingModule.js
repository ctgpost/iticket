function BookingModule() {
  const [bookings, setBookings] = React.useState([]);
  const [showModal, setShowModal] = React.useState(false);
  const [editingBooking, setEditingBooking] = React.useState(null);
  const [formData, setFormData] = React.useState({Status: 'Pending'});
  const [alert, setAlert] = React.useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(null);

  React.useEffect(() => {
    loadBookings();
    const interval = setInterval(loadBookings, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadBookings = async () => {
    try {
      const result = await trickleListObjects('booking', 100, true).catch(() => ({items: []}));
      setBookings(result.items.map(item => ({id: item.objectId, ...item.objectData})));
    } catch (error) {
      console.error('Error loading bookings:', error);
      setBookings([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBooking) {
        await trickleUpdateObject('booking', editingBooking.id, formData);
        setAlert({type: 'success', message: 'Booking updated successfully'});
      } else {
        await trickleCreateObject('booking', {...formData, CreatedBy: getCurrentUser().username});
        setAlert({type: 'success', message: 'Booking created successfully'});
      }
      setShowModal(false);
      setEditingBooking(null);
      setFormData({Status: 'Pending'});
      loadBookings();
    } catch (error) {
      setAlert({type: 'error', message: 'Failed to save booking'});
    }
  };

  const handleEdit = (booking) => {
    setEditingBooking(booking);
    setFormData(booking);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    try {
      await trickleDeleteObject('booking', id);
      setAlert({type: 'success', message: 'Booking deleted successfully'});
      setShowDeleteConfirm(null);
      loadBookings();
    } catch (error) {
      setAlert({type: 'error', message: 'Failed to delete booking'});
    }
  };

  return (
    <div>
      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl md:text-3xl">Booking & Sales</h1>
        <button onClick={() => {
          setEditingBooking(null);
          setFormData({Status: 'Pending'});
          setShowModal(true);
        }} className="btn-primary">
          <div className="flex items-center gap-2">
            <div className="icon-plus text-lg"></div>
            <span>New Booking</span>
          </div>
        </button>
      </div>
      <div className="card overflow-x-auto -mx-4 sm:mx-0">
        <table className="w-full min-w-[700px]">
          <thead>
            <tr className="border-b" style={{borderColor: 'var(--border)'}}>
              <th className="text-left py-3 px-4">Booking#</th>
              <th className="text-left py-3 px-4">Passenger</th>
              <th className="text-left py-3 px-4">Destination</th>
              <th className="text-left py-3 px-4">Departure</th>
              <th className="text-left py-3 px-4">Amount</th>
              <th className="text-left py-3 px-4">Status</th>
              <th className="text-left py-3 px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map(b => (
              <tr key={b.id} className="border-b" style={{borderColor: 'var(--border)'}}>
                <td className="py-3 px-4">{b.BookingNumber}</td>
                <td className="py-3 px-4">{b.PassengerName}</td>
                <td className="py-3 px-4">{b.Destination}</td>
                <td className="py-3 px-4">{new Date(b.DepartureDate).toLocaleDateString()}</td>
                <td className="py-3 px-4">${b.Amount}</td>
                <td className="py-3 px-4">
                  <span className={b.Status === 'Confirmed' ? 'text-green-600' : 'text-orange-600'}>{b.Status}</span>
                </td>
                <td className="py-3 px-4">
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(b)} className="px-3 py-1 rounded text-sm" style={{backgroundColor: 'var(--luxury-bronze)', color: 'white'}} title="Edit">
                      <div className="icon-edit text-sm"></div>
                    </button>
                    <button onClick={() => setShowDeleteConfirm(b)} className="px-3 py-1 rounded text-sm" style={{backgroundColor: 'var(--destructive)', color: 'white'}} title="Delete">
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
        setEditingBooking(null);
      }} title={editingBooking ? 'Edit Booking' : 'New Booking'}>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <input className="input-field" placeholder="Booking Number" value={formData.BookingNumber || ''} required onChange={e => setFormData({...formData, BookingNumber: e.target.value})} />
            <input className="input-field" placeholder="Passenger Name" value={formData.PassengerName || ''} required onChange={e => setFormData({...formData, PassengerName: e.target.value})} />
            <input className="input-field" placeholder="Passport Number" value={formData.PassportNumber || ''} required onChange={e => setFormData({...formData, PassportNumber: e.target.value})} />
            <input className="input-field" placeholder="Destination" value={formData.Destination || ''} required onChange={e => setFormData({...formData, Destination: e.target.value})} />
            <input type="datetime-local" className="input-field" value={formData.DepartureDate || ''} required onChange={e => setFormData({...formData, DepartureDate: e.target.value})} />
            <input type="datetime-local" className="input-field" value={formData.ReturnDate || ''} required onChange={e => setFormData({...formData, ReturnDate: e.target.value})} />
            <input type="number" className="input-field" placeholder="Amount" value={formData.Amount || ''} required onChange={e => setFormData({...formData, Amount: parseInt(e.target.value)})} />
            <select className="input-field" value={formData.Status || 'Pending'} onChange={e => setFormData({...formData, Status: e.target.value})}>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
          <button type="submit" className="btn-primary w-full">{editingBooking ? 'Update Booking' : 'Create Booking'}</button>
        </form>
      </Modal>
      
      {showDeleteConfirm && (
        <Modal isOpen={true} onClose={() => setShowDeleteConfirm(null)} title="Confirm Delete" size="sm">
          <div className="mb-6">
            <p>Are you sure you want to delete this booking?</p>
            <p className="font-semibold mt-2">{showDeleteConfirm.BookingNumber} - {showDeleteConfirm.PassengerName}</p>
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