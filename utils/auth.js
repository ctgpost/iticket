const STORAGE_KEY = 'airtravel_user';

const DEMO_USERS = [
  { id: 1, username: 'admin', password: 'admin123', role: 'admin', name: 'Admin User' },
  { id: 2, username: 'manager', password: 'manager123', role: 'manager', name: 'Manager User' },
  { id: 3, username: 'staff', password: 'staff123', role: 'staff', name: 'Staff User' },
];

async function login(username, password) {
  const user = DEMO_USERS.find(u => u.username === username && u.password === password);
  
  if (user) {
    const userData = { id: user.id, username: user.username, role: user.role, name: user.name };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    return { success: true, user: userData };
  }
  
  return { success: false, message: 'Invalid username or password' };
}

function logout() {
  localStorage.removeItem(STORAGE_KEY);
}

function getCurrentUser() {
  const userData = localStorage.getItem(STORAGE_KEY);
  return userData ? JSON.parse(userData) : null;
}

function hasPermission(userRole, requiredRoles) {
  return requiredRoles.includes(userRole);
}