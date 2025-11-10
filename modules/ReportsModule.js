function ReportsModule() {
  const [reportType, setReportType] = React.useState('bookings');
  const [data, setData] = React.useState([]);
  const [dateRange, setDateRange] = React.useState({start: '', end: ''});

  React.useEffect(() => {
    loadReport();
  }, [reportType]);

  const loadReport = async () => {
    try {
      const result = await trickleListObjects(reportType === 'bookings' ? 'booking' : 'ticket_purchase', 100, true).catch(() => ({items: []}));
      setData(result.items.map(item => ({id: item.objectId, ...item.objectData})));
    } catch (error) {
      console.error('Error loading report:', error);
      setData([]);
    }
  };

  const exportData = () => {
    const csv = data.map(row => Object.values(row).join(',')).join('\n');
    const blob = new Blob([csv], {type: 'text/csv'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${reportType}_report.csv`;
    a.click();
  };

  return (
    <div>
      <h1 className="text-xl sm:text-2xl md:text-3xl mb-4 sm:mb-6">Reports</h1>
      <div className="card mb-4 sm:mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <select className="input-field" value={reportType} onChange={e => setReportType(e.target.value)}>
            <option value="bookings">Bookings Report</option>
            <option value="purchases">Purchase Report</option>
          </select>
          <input type="date" className="input-field" placeholder="Start Date" onChange={e => setDateRange({...dateRange, start: e.target.value})} />
          <input type="date" className="input-field" placeholder="End Date" onChange={e => setDateRange({...dateRange, end: e.target.value})} />
          <button onClick={exportData} className="btn-primary w-full sm:w-auto">
            <div className="flex items-center gap-2 justify-center">
              <div className="icon-download text-base sm:text-lg"></div>
              <span>Export CSV</span>
            </div>
          </button>
        </div>
      </div>
      <div className="card">
        <div className="mb-3 sm:mb-4">
          <h2 className="text-base sm:text-lg md:text-xl">Total Records: {data.length}</h2>
        </div>
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <table className="w-full min-w-[600px]">
            <thead>
              <tr className="border-b" style={{borderColor: 'var(--border)'}}>
                {reportType === 'bookings' ? (
                  <>
                    <th className="text-left py-3 px-4">Booking#</th>
                    <th className="text-left py-3 px-4">Passenger</th>
                    <th className="text-left py-3 px-4">Destination</th>
                    <th className="text-left py-3 px-4">Amount</th>
                    <th className="text-left py-3 px-4">Status</th>
                  </>
                ) : (
                  <>
                    <th className="text-left py-3 px-4">Purchase#</th>
                    <th className="text-left py-3 px-4">Agent</th>
                    <th className="text-left py-3 px-4">Tickets</th>
                    <th className="text-left py-3 px-4">Cost</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {data.map(row => (
                <tr key={row.id} className="border-b" style={{borderColor: 'var(--border-color)'}}>
                  {reportType === 'bookings' ? (
                    <>
                      <td className="py-3 px-4">{row.BookingNumber}</td>
                      <td className="py-3 px-4">{row.PassengerName}</td>
                      <td className="py-3 px-4">{row.Destination}</td>
                      <td className="py-3 px-4">${row.Amount}</td>
                      <td className="py-3 px-4">{row.Status}</td>
                    </>
                  ) : (
                    <>
                      <td className="py-3 px-4">{row.PurchaseNumber}</td>
                      <td className="py-3 px-4">{row.AgentName}</td>
                      <td className="py-3 px-4">{row.TicketCount}</td>
                      <td className="py-3 px-4">${row.TotalCost}</td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}