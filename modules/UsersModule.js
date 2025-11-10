function UsersModule() {
  const [users, setUsers] = React.useState([]);
  const [showModal, setShowModal] = React.useState(false);
  const [formData, setFormData] = React.useState({Role: 'staff', IsActive: true});
  const [alert, setAlert] = React.useState(null);

  React.useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const result = await trickleListObjects('user', 50, true).catch(() => ({items: []}));
      setUsers(result.items.map(item => ({id: item.objectId, ...item.objectData})));
    } catch (error) {
      console.error('Error loading users:', error);
      setUsers([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await trickleCreateObject('user', formData);
      setAlert({type: 'success', message: 'User created successfully'});
      setShowModal(false);
      loadUsers();
      setFormData({Role: 'staff', IsActive: true});
    } catch (error) {
      setAlert({type: 'error', message: 'Failed to create user'});
    }
  };

  const toggleStatus = async (id, isActive) => {
    await trickleUpdateObject('user', id, {IsActive: !isActive});
    loadUsers();
  };

  return (
    <div>
      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl md:text-3xl">User Management</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary">New User</button>
      </div>
      <div className="card overflow-x-auto -mx-4 sm:mx-0">
        <table className="w-full min-w-[700px]">
          <thead>
            <tr className="border-b" style={{borderColor: 'var(--border)'}}>
              <th className="text-left py-3 px-4">Username</th>
              <th className="text-left py-3 px-4">Full Name</th>
              <th className="text-left py-3 px-4">Email</th>
              <th className="text-left py-3 px-4">Role</th>
              <th className="text-left py-3 px-4">Status</th>
              <th className="text-left py-3 px-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-b" style={{borderColor: 'var(--border-color)'}}>
                <td className="py-3 px-4">{u.Username}</td>
                <td className="py-3 px-4">{u.FullName}</td>
                <td className="py-3 px-4">{u.Email}</td>
                <td className="py-3 px-4 capitalize">{u.Role}</td>
                <td className="py-3 px-4">
                  {u.IsActive ? <span className="text-green-600">Active</span> : <span className="text-red-600">Inactive</span>}
                </td>
                <td className="py-3 px-4">
                  <button onClick={() => toggleStatus(u.id, u.IsActive)} className="btn-primary text-sm py-1 px-3">
                    {u.IsActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="New User">
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 mb-4">
            <input className="input-field" placeholder="Username" required onChange={e => setFormData({...formData, Username: e.target.value})} />
            <input className="input-field" placeholder="Full Name" required onChange={e => setFormData({...formData, FullName: e.target.value})} />
            <input type="email" className="input-field" placeholder="Email" required onChange={e => setFormData({...formData, Email: e.target.value})} />
            <select className="input-field" value={formData.Role} onChange={e => setFormData({...formData, Role: e.target.value})}>
              <option value="staff">Staff</option>
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <button type="submit" className="btn-primary w-full">Create User</button>
        </form>
      </Modal>
    </div>
  );
}
