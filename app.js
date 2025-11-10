class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Something went wrong</h1>
            <button onClick={() => window.location.reload()} className="btn-primary">
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function App() {
  try {
    const [currentUser, setCurrentUser] = React.useState(null);
    const [currentPage, setCurrentPage] = React.useState('dashboard');
    const [loading, setLoading] = React.useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

    React.useEffect(() => {
      const user = getCurrentUser();
      setCurrentUser(user);
      setLoading(false);
    }, []);

    const handleLogin = (user) => {
      setCurrentUser(user);
    };

    const handleLogout = () => {
      logout();
      setCurrentUser(null);
    };

    React.useEffect(() => {
      window.dashboardNavigation = (page) => {
        setCurrentPage(page);
      };
      return () => {
        delete window.dashboardNavigation;
      };
    }, []);

    if (loading) {
      return (
        <div className="min-h-screen flex items-center justify-center" style={{backgroundColor: 'var(--background)'}}>
          <div className="text-center">
            <div className="icon-plane text-5xl mb-4 animate-float" style={{color: 'var(--luxury-gold)'}}></div>
            <div className="text-xl font-medium" style={{color: 'var(--foreground)'}}>Loading...</div>
          </div>
        </div>
      );
    }

    if (!currentUser) {
      return <LoginPage onLogin={handleLogin} />;
    }

    return (
      <div className="flex h-screen" data-name="app" data-file="app.js">
        <PWAInstallPrompt />
        <Sidebar 
          currentPage={currentPage} 
          onPageChange={(page) => {
            setCurrentPage(page);
            setMobileMenuOpen(false);
          }}
          userRole={currentUser.role}
          mobileMenuOpen={mobileMenuOpen}
          onMobileMenuClose={() => setMobileMenuOpen(false)}
        />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Header 
            user={currentUser} 
            onLogout={handleLogout}
            onMobileMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)}
          />
          <main className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-6 pb-20 lg:pb-6">
            <Dashboard currentPage={currentPage} userRole={currentUser.role} />
          </main>
          <MobileBottomNav 
            currentPage={currentPage}
            onPageChange={setCurrentPage}
            userRole={currentUser.role}
          />
        </div>
      </div>
    );
  } catch (error) {
    console.error('App component error:', error);
    return null;
  }
}

function LoginPage({ onLogin }) {
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [alert, setAlert] = React.useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(username, password);
    if (result.success) {
      onLogin(result.user);
    } else {
      setAlert({ type: 'error', message: result.message });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center" style={{backgroundColor: 'var(--background)'}}>
      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
      <div className="card w-full max-w-md animate-luxury-fade">
        <div className="text-center mb-6">
          <div className="icon-plane text-5xl mb-4 animate-float" style={{color: 'var(--luxury-gold)'}}></div>
          <h1 className="text-3xl font-bold" style={{color: 'var(--foreground)'}}>
            Air Travel Management
          </h1>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block mb-2 font-medium">Username</label>
            <input
              type="text"
              className="input-field"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="mb-6">
            <label className="block mb-2 font-medium">Password</label>
            <input
              type="password"
              className="input-field"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            <span className="flex items-center justify-center gap-2">
              <div className="icon-log-in text-lg"></div>
              <span>Login</span>
            </span>
          </button>
        </form>
        <div className="mt-4 text-sm text-center opacity-70" style={{color: 'var(--foreground)'}}>
          Demo: admin/admin123, manager/manager123, staff/staff123
        </div>
      </div>
    </div>
  );
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js')
      .then(registration => {
        console.log('Service Worker registered successfully:', registration.scope);
      })
      .catch(error => {
        console.log('Service Worker registration failed:', error);
      });
  });
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
