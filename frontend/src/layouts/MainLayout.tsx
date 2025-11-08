import { FC, ReactNode, useState, useEffect } from 'react';
import { Bell, User, Wallet, Copy, Check, Activity } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Sidebar from '../components/Sidebar';

interface MainLayoutProps {
  children: ReactNode;
}

interface PriceData {
  symbol: string;
  price: number;
  change24h?: number;
}

const MainLayout: FC<MainLayoutProps> = ({ children }) => {
  const { walletAddress, subscription } = useAuth();
  const [copied, setCopied] = useState(false);
  const [prices, setPrices] = useState<PriceData[]>([
    { symbol: 'ETH/USD', price: 0, change24h: 0 },
    { symbol: 'BTC/USD', price: 0, change24h: 0 },
    { symbol: 'USDC/USD', price: 1.00, change24h: 0 },
  ]);

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || '';
        const response = await fetch(`${apiUrl}/api/analytics/prices`);
        if (response.ok) {
          const data = await response.json();
          if (data.prices && Array.isArray(data.prices)) {
            const updatedPrices = data.prices.map((p: any) => ({
              symbol: p.symbol || 'UNKNOWN',
              price: parseFloat(p.formattedPrice?.replace(/[$,]/g, '') || p.price || '0'),
              change24h: p.change24h || 0,
            }));
            setPrices(updatedPrices);
          }
        }
      } catch (error) {
        console.error('Error fetching prices:', error);
      }
    };

    fetchPrices();
    // Update prices every 10 seconds
    const interval = setInterval(fetchPrices, 10000);
    return () => clearInterval(interval);
  }, []);

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const copyAddress = () => {
    if (walletAddress) {
      navigator.clipboard.writeText(walletAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Header */}
        <header className="bg-slate-900/50 backdrop-blur border-b border-slate-800 px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Market Ticker */}
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-green-400" />
                <span className="text-slate-400">Live</span>
              </div>
              {prices.map((price, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="text-slate-500">{price.symbol}</span>
                  <span className="text-white font-mono">
                    ${price.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className={(price.change24h || 0) >= 0 ? 'text-green-400' : 'text-red-400'}>
                    {(price.change24h || 0) >= 0 ? '+' : ''}{(price.change24h || 0).toFixed(2)}%
                  </span>
                </div>
              ))}
            </div>

            {/* User Section */}
            <div className="flex items-center gap-4">
              {/* Notification Icon */}
              <button className="relative p-2 rounded-lg hover:bg-slate-800/50 transition-colors">
                <Bell className="w-5 h-5 text-slate-400" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-cyan-400 rounded-full"></span>
              </button>

              {/* User Profile Button */}
              <button className="flex items-center gap-3 px-4 py-2 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors">
                <User className="w-5 h-5 text-cyan-400" />
              </button>

              {/* Wallet Address */}
              {walletAddress && (
                <button
                  onClick={copyAddress}
                  className="flex items-center gap-3 px-4 py-2 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors cursor-pointer group"
                  title="Click to copy full address"
                >
                  <Wallet className="w-5 h-5 text-cyan-400" />
                  <div className="text-left">
                    <p className="text-white font-mono text-sm">
                      {formatAddress(walletAddress)}
                    </p>
                    {subscription && (
                      <p className="text-xs text-green-400">
                        {subscription.tier.toUpperCase()} • Active
                      </p>
                    )}
                  </div>
                  {copied ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-slate-400 group-hover:text-cyan-400 transition-colors" />
                  )}
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
