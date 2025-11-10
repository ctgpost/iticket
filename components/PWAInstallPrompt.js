function PWAInstallPrompt() {
  try {
    const [deferredPrompt, setDeferredPrompt] = React.useState(null);
    const [showInstall, setShowInstall] = React.useState(false);

    React.useEffect(() => {
      const handler = (e) => {
        e.preventDefault();
        setDeferredPrompt(e);
        setShowInstall(true);
      };

      window.addEventListener('beforeinstallprompt', handler);

      return () => {
        window.removeEventListener('beforeinstallprompt', handler);
      };
    }, []);

    const handleInstallClick = async () => {
      if (!deferredPrompt) return;

      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      
      if (outcome === 'accepted') {
        console.log('PWA installed');
      }
      
      setDeferredPrompt(null);
      setShowInstall(false);
    };

    if (!showInstall) return null;

    return (
      <div 
        className="fixed bottom-20 lg:bottom-6 left-4 right-4 lg:left-auto lg:right-6 z-50 card max-w-md shadow-2xl animate-luxury-fade"
        data-name="pwa-install-prompt"
        data-file="components/PWAInstallPrompt.js"
      >
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0" 
               style={{background: 'linear-gradient(135deg, var(--luxury-gold), var(--luxury-bronze))'}}>
            <div className="icon-download text-2xl text-white"></div>
          </div>
          <div className="flex-1">
            <h3 className="font-bold mb-1" style={{color: 'var(--foreground)'}}>Install App</h3>
            <p className="text-sm opacity-70 mb-3" style={{color: 'var(--foreground)'}}>
              Install AirTravel app for offline access and better experience
            </p>
            <div className="flex gap-2">
              <button 
                onClick={handleInstallClick}
                className="btn-primary text-sm"
              >
                Install
              </button>
              <button 
                onClick={() => setShowInstall(false)}
                className="px-4 py-2 rounded-lg text-sm"
                style={{backgroundColor: 'var(--secondary)'}}
              >
                Later
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('PWAInstallPrompt component error:', error);
    return null;
  }
}