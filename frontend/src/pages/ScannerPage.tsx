import { FC, useState } from 'react';
import { Search, AlertTriangle, Shield, TrendingUp, Clock, Activity } from 'lucide-react';
import BotDetectionScan from '../components/BotDetectionScan';
import ScanAnalysis from '../components/ScanAnalysis';

const ScannerPage: FC = () => {
  const [scanAddress, setScanAddress] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);

  const handleScan = async () => {
    if (!scanAddress) return;
    
    setIsScanning(true);
    
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      const response = await fetch(`${apiUrl}/api/scan/address`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: scanAddress }),
      });
      
      if (response.ok) {
        const data = await response.json();
        setScanResult(data);
      }
    } catch (error) {
      console.error('Scan error:', error);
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
          {['0x742d...bED1', '0x3f5G...f0bE', '0x78e8...D12h'].map((addr) => (
            <button
              key={addr}
              onClick={() => setScanAddress(addr)}
              className="px-3 py-1 bg-slate-700 hover:bg-slate-600 text-cyan-400 text-sm rounded-md transition-all"
            >
              {addr}
            </button>
          ))}
        </div>
      </div>

      {/* Scan Result */}
      {scanResult && (
        <div className="bg-slate-800/40 backdrop-blur border border-slate-700 rounded-xl p-8">
          <h2 className="text-xl font-bold text-white mb-6">Scan Results</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <Activity className="w-5 h-5 text-blue-400" />
                <p className="text-slate-400 text-sm">Bot Score</p>
              </div>
              <p className="text-3xl font-bold text-white">{scanResult.score || 87}</p>
            </div>

            <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <Clock className="w-5 h-5 text-yellow-400" />
                <p className="text-slate-400 text-sm">Avg Reaction</p>
              </div>
              <p className="text-3xl font-bold text-white">45ms</p>
            </div>

            <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-5 h-5 text-purple-400" />
                <p className="text-slate-400 text-sm">Trade Frequency</p>
              </div>
              <p className="text-3xl font-bold text-white">120/hr</p>
            </div>

            <div className="bg-slate-900/50 border border-slate-600 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-2">
                <Shield className="w-5 h-5 text-green-400" />
                <p className="text-slate-400 text-sm">Precision</p>
              </div>
              <p className="text-3xl font-bold text-white">98%</p>
            </div>
          </div>

          {/* Classification */}
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-red-500/20 rounded-lg">
                <AlertTriangle className="w-8 h-8 text-red-400" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-bold text-red-400 mb-1">Bad Bot Detected</h3>
                <p className="text-slate-300 text-sm">
                  Front-running detected with consistent sub-100ms reactions
                </p>
              </div>
              <div className="text-center">
                <span className="inline-flex items-center justify-center w-16 h-16 rounded-full font-bold text-2xl bg-red-500/20 text-red-400 border-2 border-red-500">
                  87
                </span>
              </div>
            </div>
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
