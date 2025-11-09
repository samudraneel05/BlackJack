import { FC, useState, useEffect } from 'react';
import { Search, AlertTriangle, Shield, TrendingUp, Clock, Activity } from 'lucide-react';
import WalletNetworkGraph from '../components/WalletNetworkGraph';

const ScannerPage: FC = () => {
  const [scanAddress, setScanAddress] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [recentAddresses, setRecentAddresses] = useState<string[]>([]);

  // Fetch some recent addresses for quick scan
  const fetchRecentAddresses = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${apiUrl}/api/analytics/activity/recent?limit=3`);
      if (response.ok) {
        const data = await response.json();
        if (data.bots && data.bots.length > 0) {
          const addresses = data.bots.slice(0, 3).map((bot: any) => bot.walletAddress);
          setRecentAddresses(addresses);
        }
      }
    } catch (error) {
      console.error('Error fetching recent addresses:', error);
    }
  };

  // Fetch recent addresses on component mount
  useEffect(() => {
    fetchRecentAddresses();
  }, []);

  const handleScan = async () => {
    if (!scanAddress) return;
    
    // Basic validation
    if (!scanAddress.startsWith('0x') || scanAddress.length !== 42) {
      setError('Invalid Ethereum address format');
      return;
    }
    
    setIsScanning(true);
    setError(null);
    setScanResult(null);
    
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      // Use the correct endpoint that exists
      const response = await fetch(`${apiUrl}/api/user/${scanAddress}/status`);
      
      if (response.ok) {
        const data = await response.json();
        setScanResult(data);
      } else {
        setError('Failed to analyze address. Please try again.');
      }
    } catch (error) {
      console.error('Scan error:', error);
      setError('Error connecting to backend. Please ensure the server is running.');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="p-8 space-y-8 [font-family:'Inter',sans-serif]">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <Search className="w-8 h-8 text-white/70" />
          <h1 className="text-3xl font-bold text-white">Scanner</h1>
        </div>
        <p className="text-white/50">Analyze any address for bot behavior</p>
      </div>

      {/* Scan Input Section */}
      <div className="bg-white/5 backdrop-blur border border-white/10 rounded-xl p-8">
        <h2 className="text-xl font-bold text-white mb-6">Scan Address</h2>
        
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
            <input
              type="text"
              placeholder="Enter wallet address (0x...)"
              value={scanAddress}
              onChange={(e) => setScanAddress(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-12 pr-4 py-4 text-white placeholder-white/30 focus:outline-none focus:border-white/30"
            />
          </div>
          <button
            onClick={handleScan}
            disabled={!scanAddress || isScanning}
            className="px-8 py-4 bg-white/10 hover:bg-white/20 disabled:bg-white/10 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all"
          >
            {isScanning ? 'Scanning...' : 'Scan'}
          </button>
        </div>

        {/* Quick Examples */}
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="text-white/40 text-sm">Quick scan:</span>
          {recentAddresses.length > 0 ? (
            recentAddresses.map((addr) => (
              <button
                key={addr}
                onClick={() => setScanAddress(addr)}
                className="px-3 py-1 bg-white/10 hover:bg-slate-600 text-white/70 text-sm rounded-md transition-all font-mono"
              >
                {addr.slice(0, 6)}...{addr.slice(-4)}
              </button>
            ))
          ) : (
            <span className="text-slate-600 text-sm">Loading recent addresses...</span>
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}
      </div>

      {/* Scan Result */}
      {scanResult && (
        <div className="bg-white/5 backdrop-blur border border-white/10 rounded-xl p-8">
          <h2 className="text-xl font-bold text-white mb-6">Scan Results for {scanResult.walletAddress}</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-slate-900/50 border border-white/10 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <Activity className="w-5 h-5 text-white/60" />
                <p className="text-white/50 text-sm">Bot Score</p>
              </div>
              <p className="text-3xl font-bold text-white">{scanResult.botScore || 0}</p>
            </div>

            <div className="bg-slate-900/50 border border-white/10 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="w-5 h-5 text-yellow-400" />
                <p className="text-white/50 text-sm">Trade Count</p>
              </div>
              <p className="text-3xl font-bold text-white">{scanResult.tradeCount || 0}</p>
            </div>

            <div className="bg-slate-900/50 border border-white/10 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-5 h-5 text-white/70" />
                <p className="text-white/50 text-sm">Category</p>
              </div>
              <p className="text-xl font-bold text-white">{scanResult.category || 'UNKNOWN'}</p>
            </div>

            <div className="bg-slate-900/50 border border-white/10 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <Shield className="w-5 h-5 text-green-400" />
                <p className="text-white/50 text-sm">Risk Level</p>
              </div>
              <p className="text-xl font-bold text-white">{scanResult.riskLevel || 'NONE'}</p>
            </div>
          </div>

          {/* Classification */}
          <div className={`${
            scanResult.category === 'BAD_BOT' 
              ? 'bg-red-500/10 border-red-500/30' 
              : scanResult.category === 'GOOD_BOT'
              ? 'bg-green-500/10 border-green-500/30'
              : scanResult.category === 'SUSPICIOUS'
              ? 'bg-yellow-500/10 border-yellow-500/30'
              : 'bg-white/5 border-white/10'
          } border rounded-lg p-6`}>
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-lg ${
                scanResult.category === 'BAD_BOT'
                  ? 'bg-red-500/20'
                  : scanResult.category === 'GOOD_BOT'
                  ? 'bg-green-500/20'
                  : scanResult.category === 'SUSPICIOUS'
                  ? 'bg-yellow-500/20'
                  : 'bg-white/10'
              }`}>
                {scanResult.category === 'BAD_BOT' ? (
                  <AlertTriangle className="w-8 h-8 text-red-400" />
                ) : scanResult.category === 'GOOD_BOT' ? (
                  <Shield className="w-8 h-8 text-green-400" />
                ) : (
                  <Activity className="w-8 h-8 text-white/60" />
                )}
              </div>
              <div className="flex-1">
                <h3 className={`text-xl font-bold mb-1 ${
                  scanResult.category === 'BAD_BOT'
                    ? 'text-red-400'
                    : scanResult.category === 'GOOD_BOT'
                    ? 'text-green-400'
                    : scanResult.category === 'SUSPICIOUS'
                    ? 'text-yellow-400'
                    : 'text-white/60'
                }`}>
                  {scanResult.category === 'BAD_BOT' 
                    ? 'Bad Bot Detected' 
                    : scanResult.category === 'GOOD_BOT'
                    ? 'Good Bot Detected'
                    : scanResult.category === 'SUSPICIOUS'
                    ? 'Suspicious Activity'
                    : 'Human Trader'}
                </h3>
                <p className="text-white/60 text-sm">
                  {scanResult.reason || 'No analysis available'}
                </p>
                {scanResult.botType && (
                  <p className="text-white/50 text-xs mt-2">
                    Bot Type: {scanResult.botType}
                  </p>
                )}
              </div>
              <div className="text-center">
                <span className={`inline-flex items-center justify-center w-16 h-16 rounded-full font-bold text-2xl border-2 ${
                  scanResult.category === 'BAD_BOT'
                    ? 'bg-red-500/20 text-red-400 border-red-500'
                    : scanResult.category === 'GOOD_BOT'
                    ? 'bg-green-500/20 text-green-400 border-green-500'
                    : scanResult.category === 'SUSPICIOUS'
                    ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500'
                    : 'bg-white/10 text-white/60 border-white/30'
                }`}>
                  {scanResult.botScore || 0}
                </span>
              </div>
            </div>

            {/* Signals/Reasons */}
            {scanResult.signals && scanResult.signals.length > 0 && (
              <div className="mt-4 pt-4 border-t border-white/10">
                <h4 className="text-white font-semibold mb-2">Detection Signals:</h4>
                <ul className="list-disc list-inside space-y-1">
                  {scanResult.signals.map((signal: string, idx: number) => (
                    <li key={idx} className="text-white/60 text-sm">{signal}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Trading Network Visualization */}
      {scanResult && (
        <div className="bg-white/5 backdrop-blur border border-white/10 rounded-xl p-8">
          <h2 className="text-xl font-bold text-white mb-6">Trading Network</h2>
          <p className="text-white/50 mb-6">
            Interactive visualization of wallets that traded with <span className="text-white font-mono">{scanResult.walletAddress}</span>
          </p>
          <WalletNetworkGraph walletAddress={scanResult.walletAddress} />
        </div>
      )}
    </div>
  );
};

export default ScannerPage;
