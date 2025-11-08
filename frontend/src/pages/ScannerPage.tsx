import { FC, useState, useEffect } from 'react';
import { Search, AlertTriangle, Shield, TrendingUp, Clock, Activity } from 'lucide-react';
import BotDetectionScan from '../components/BotDetectionScan';
import ScanAnalysis from '../components/ScanAnalysis';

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
    <div className="p-8 space-y-8">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <Search className="w-8 h-8 text-cyan-400" />
          <h1 className="text-3xl font-bold text-white">Scanner</h1>
        </div>
        <p className="text-slate-400">Analyze any address for bot behavior</p>
      </div>

      {/* Scan Input Section */}
      <div className="bg-slate-800/40 backdrop-blur border border-slate-700 rounded-xl p-8">
        <h2 className="text-xl font-bold text-white mb-6">Scan Address</h2>
        
        <div className="flex gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Enter wallet address (0x...)"
              value={scanAddress}
              onChange={(e) => setScanAddress(e.target.value)}
              className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-12 pr-4 py-4 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
          <button
            onClick={handleScan}
            disabled={!scanAddress || isScanning}
            className="px-8 py-4 bg-cyan-500 hover:bg-cyan-600 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-all"
          >
            {isScanning ? 'Scanning...' : 'Scan'}
          </button>
        </div>

        {/* Quick Examples */}
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="text-slate-500 text-sm">Quick scan:</span>
          {recentAddresses.length > 0 ? (
            recentAddresses.map((addr) => (
              <button
                key={addr}
                onClick={() => setScanAddress(addr)}
                className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-cyan-400 text-sm rounded-md transition-all font-mono"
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
        <div className="bg-slate-800/40 backdrop-blur border border-slate-700 rounded-xl p-8">
          <h2 className="text-xl font-bold text-white mb-6">Scan Results for {scanResult.walletAddress}</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <Activity className="w-5 h-5 text-blue-400" />
                <p className="text-slate-400 text-sm">Bot Score</p>
              </div>
              <p className="text-3xl font-bold text-white">{scanResult.botScore || 0}</p>
            </div>

            <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="w-5 h-5 text-yellow-400" />
                <p className="text-slate-400 text-sm">Trade Count</p>
              </div>
              <p className="text-3xl font-bold text-white">{scanResult.tradeCount || 0}</p>
            </div>

            <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-5 h-5 text-purple-400" />
                <p className="text-slate-400 text-sm">Category</p>
              </div>
              <p className="text-xl font-bold text-white">{scanResult.category || 'UNKNOWN'}</p>
            </div>

            <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <Shield className="w-5 h-5 text-green-400" />
                <p className="text-slate-400 text-sm">Risk Level</p>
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
              : 'bg-blue-500/10 border-blue-500/30'
          } border rounded-lg p-6`}>
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-lg ${
                scanResult.category === 'BAD_BOT'
                  ? 'bg-red-500/20'
                  : scanResult.category === 'GOOD_BOT'
                  ? 'bg-green-500/20'
                  : scanResult.category === 'SUSPICIOUS'
                  ? 'bg-yellow-500/20'
                  : 'bg-blue-500/20'
              }`}>
                {scanResult.category === 'BAD_BOT' ? (
                  <AlertTriangle className="w-8 h-8 text-red-400" />
                ) : scanResult.category === 'GOOD_BOT' ? (
                  <Shield className="w-8 h-8 text-green-400" />
                ) : (
                  <Activity className="w-8 h-8 text-blue-400" />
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
                    : 'text-blue-400'
                }`}>
                  {scanResult.category === 'BAD_BOT' 
                    ? 'Bad Bot Detected' 
                    : scanResult.category === 'GOOD_BOT'
                    ? 'Good Bot Detected'
                    : scanResult.category === 'SUSPICIOUS'
                    ? 'Suspicious Activity'
                    : 'Human Trader'}
                </h3>
                <p className="text-slate-300 text-sm">
                  {scanResult.reason || 'No analysis available'}
                </p>
                {scanResult.botType && (
                  <p className="text-slate-400 text-xs mt-2">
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
                    : 'bg-blue-500/20 text-blue-400 border-blue-500'
                }`}>
                  {scanResult.botScore || 0}
                </span>
              </div>
            </div>

            {/* Signals/Reasons */}
            {scanResult.signals && scanResult.signals.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-600">
                <h4 className="text-white font-semibold mb-2">Detection Signals:</h4>
                <ul className="list-disc list-inside space-y-1">
                  {scanResult.signals.map((signal: string, idx: number) => (
                    <li key={idx} className="text-slate-300 text-sm">{signal}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Scanner Tools */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bot Detection Component */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4">Quick Scan Tool</h2>
          <BotDetectionScan />
        </div>

        {/* Analysis Component */}
        <div>
          <h2 className="text-xl font-bold text-white mb-4">Bot Analysis</h2>
          <ScanAnalysis />
        </div>
      </div>

      {/* Information Box */}
      <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-6">
        <h3 className="text-lg font-bold text-cyan-400 mb-3">How Bot Detection Works</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div>
            <h4 className="text-white font-semibold mb-2">1. Reaction Time Analysis</h4>
            <p className="text-slate-400">
              Measures time between price updates and trades. Bots typically react in &lt;100ms.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-2">2. Pattern Recognition</h4>
            <p className="text-slate-400">
              Identifies repetitive trading patterns and consistent behavior across time periods.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-2">3. Behavioral Scoring</h4>
            <p className="text-slate-400">
              Assigns 0-100 score based on multiple signals. Scores &gt;60 indicate bot behavior.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScannerPage;
