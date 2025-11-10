function SettingsModule() {
  const [settings, setSettings] = React.useState([]);
  const [alert, setAlert] = React.useState(null);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const result = await trickleListObjects('system_setting', 20, true).catch(() => ({items: []}));
      setSettings(result.items.map(item => ({id: item.objectId, ...item.objectData})));
    } catch (error) {
      console.error('Error loading settings:', error);
      setSettings([]);
    }
  };

  const handleBackup = async () => {
    setLoading(true);
    try {
      const fetchAllPages = async (objectType) => {
        let allItems = [];
        let nextToken = null;
        do {
          const result = await trickleListObjects(objectType, 100, true, nextToken);
          allItems = allItems.concat(result.items);
          nextToken = result.nextPageToken;
        } while (nextToken);
        return allItems;
      };

      const allData = {
        bookings: await fetchAllPages('booking'),
        ticket_purchases: await fetchAllPages('ticket_purchase'),
        umrah_packages: await fetchAllPages('umrah_package'),
        umrah_non_packages: await fetchAllPages('umrah_non_package'),
        umrah_group_tickets: await fetchAllPages('umrah_group_ticket'),
        countries: await fetchAllPages('country'),
        users: await fetchAllPages('user'),
        system_settings: await fetchAllPages('system_setting'),
        metadata: {
          backup_date: new Date().toISOString(),
          backup_version: '1.0',
          total_records: 0
        }
      };
      
      allData.metadata.total_records = 
        allData.bookings.length + 
        allData.ticket_purchases.length + 
        allData.umrah_packages.length + 
        allData.umrah_non_packages.length +
        allData.umrah_group_tickets.length +
        allData.countries.length +
        allData.users.length +
        allData.system_settings.length;
      const blob = new Blob([JSON.stringify(allData, null, 2)], {type: 'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      setAlert({type: 'success', message: 'Backup created successfully'});
    } catch (error) {
      setAlert({type: 'error', message: 'Backup failed'});
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    if (!confirm('Are you sure? This will replace all existing data with backup data!')) {
      event.target.value = '';
      return;
    }
    
    setLoading(true);
    try {
      const text = await file.text();
      const backupData = JSON.parse(text);
      
      let restoredCount = 0;
      
      if (backupData.bookings) {
        for (const item of backupData.bookings) {
          await trickleCreateObject('booking', item.objectData);
          restoredCount++;
        }
      }
      
      if (backupData.ticket_purchases) {
        for (const item of backupData.ticket_purchases) {
          await trickleCreateObject('ticket_purchase', item.objectData);
          restoredCount++;
        }
      }
      
      if (backupData.umrah_packages) {
        for (const item of backupData.umrah_packages) {
          await trickleCreateObject('umrah_package', item.objectData);
          restoredCount++;
        }
      }
      
      if (backupData.umrah_non_packages) {
        for (const item of backupData.umrah_non_packages) {
          await trickleCreateObject('umrah_non_package', item.objectData);
          restoredCount++;
        }
      }
      
      if (backupData.umrah_group_tickets) {
        for (const item of backupData.umrah_group_tickets) {
          await trickleCreateObject('umrah_group_ticket', item.objectData);
          restoredCount++;
        }
      }
      
      if (backupData.countries) {
        for (const item of backupData.countries) {
          await trickleCreateObject('country', item.objectData);
          restoredCount++;
        }
      }
      
      if (backupData.users) {
        for (const item of backupData.users) {
          await trickleCreateObject('user', item.objectData);
          restoredCount++;
        }
      }
      
      if (backupData.system_settings) {
        for (const item of backupData.system_settings) {
          await trickleCreateObject('system_setting', item.objectData);
          restoredCount++;
        }
      }
      
      setAlert({type: 'success', message: `Backup restored successfully! ${restoredCount} records imported.`});
    } catch (error) {
      console.error('Restore error:', error);
      setAlert({type: 'error', message: 'Failed to restore backup. Please check the file format.'});
    } finally {
      setLoading(false);
      event.target.value = '';
    }
  };

  const handleReset = async () => {
    if (!confirm('Are you sure? This will clear all data! This action cannot be undone.')) return;
    
    setLoading(true);
    try {
      const tables = ['booking', 'ticket_purchase', 'umrah_package', 'umrah_non_package', 'umrah_group_ticket', 'country'];
      
      for (const table of tables) {
        const result = await trickleListObjects(table, 100, true);
        for (const item of result.items) {
          await trickleDeleteObject(table, item.objectId);
        }
      }
      
      setAlert({type: 'success', message: 'System reset completed. All data has been cleared.'});
    } catch (error) {
      setAlert({type: 'error', message: 'Failed to reset system'});
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {alert && <Alert type={alert.type} message={alert.message} onClose={() => setAlert(null)} />}
      <h1 className="text-xl sm:text-2xl md:text-3xl mb-4 sm:mb-6">Settings</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6">
        <div className="card">
          <h2 className="text-lg sm:text-xl mb-3 sm:mb-4">System Configuration</h2>
          <div className="space-y-3">
            {settings.map(s => (
              <div key={s.id} className="flex justify-between items-center p-3 rounded-lg" style={{backgroundColor: 'var(--muted)'}}>
                <div>
                  <div className="font-medium" style={{color: 'var(--foreground)'}}>{s.SettingKey}</div>
                  <div className="text-sm opacity-70" style={{color: 'var(--foreground)'}}>{s.Description}</div>
                </div>
                <div className="font-medium" style={{color: 'var(--luxury-gold)'}}>{s.SettingValue}</div>
              </div>
            ))}
          </div>
        </div>
        
      <div className="card">
        <h2 className="text-lg sm:text-xl mb-3 sm:mb-4">Data Management</h2>
        <div className="mb-4 p-3 rounded-lg" style={{backgroundColor: 'var(--muted)'}}>
          <p className="text-sm opacity-70 mb-2">Backup includes all tables:</p>
          <ul className="text-sm space-y-1 ml-4">
            <li>✓ Bookings & Sales</li>
            <li>✓ Ticket Purchases (with variants)</li>
            <li>✓ Umrah Packages & Non-Packages</li>
            <li>✓ Umrah Group Tickets</li>
            <li>✓ Countries</li>
            <li>✓ Users</li>
            <li>✓ System Settings</li>
          </ul>
        </div>
          <div className="space-y-3">
            <button onClick={handleBackup} disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 text-sm sm:text-base">
              <div className="icon-download text-base sm:text-lg"></div>
              <span className="whitespace-nowrap">{loading ? 'Creating...' : 'Backup Data'}</span>
            </button>
            
            <label className="btn-primary w-full flex items-center justify-center gap-2 cursor-pointer text-sm sm:text-base">
              <div className="icon-upload text-base sm:text-lg"></div>
              <span className="whitespace-nowrap">Restore Backup</span>
              <input type="file" accept=".json" className="hidden" onChange={handleRestore} disabled={loading} />
            </label>
            
            <button onClick={handleReset} disabled={loading} className="w-full px-4 sm:px-6 py-2.5 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 text-sm sm:text-base" style={{backgroundColor: 'var(--destructive)', color: 'white'}}>
              <div className="icon-trash-2 text-base sm:text-lg"></div>
              <span className="whitespace-nowrap">Reset System</span>
            </button>
          </div>
        </div>
      </div>
      
      <div className="card">
        <h2 className="text-lg sm:text-xl mb-3 sm:mb-4">About System</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <p className="text-xs sm:text-sm mb-1 opacity-70" style={{color: 'var(--foreground)'}}>Version</p>
            <p className="font-medium text-sm sm:text-base" style={{color: 'var(--foreground)'}}>1.0.0</p>
          </div>
          <div>
            <p className="text-xs sm:text-sm mb-1 opacity-70" style={{color: 'var(--foreground)'}}>Last Updated</p>
            <p className="font-medium text-sm sm:text-base" style={{color: 'var(--foreground)'}}>November 2025</p>
          </div>
        </div>
      </div>
    </div>
  );
}