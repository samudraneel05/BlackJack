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
}

const MainLayout: FC<MainLayoutProps> = ({ children }) => {
  const { walletAddress, subscription } = useAuth();
  const [copied, setCopied] = useState(false);
  const [prices, setPrices] = useState<PriceData[]>([
    { symbol: 'BTC/USD', price: 0 },
    { symbol: 'ETH/USD', price: 0 },
    { symbol: 'SOL/USD', price: 0 },
  ]);

  // Define fixed order for display
  const SYMBOL_ORDER = ['BTC/USD', 'ETH/USD', 'SOL/USD'];

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || '';
        const response = await fetch(`${apiUrl}/api/analytics/prices`);
        if (response.ok) {
          const data = await response.json();
          if (data.prices && Array.isArray(data.prices)) {
            // Create a map for quick lookup
            const priceMap = new Map<string, PriceData>();
            
            data.prices.forEach((p: any) => {
              const priceData: PriceData = {
                symbol: p.symbol || 'UNKNOWN',
                price: parseFloat(p.formattedPrice?.replace(/[$,]/g, '') || p.price || '0'),
              };
              priceMap.set(priceData.symbol, priceData);
            });

            // Sort according to fixed order
            const sortedPrices: PriceData[] = SYMBOL_ORDER
              .map(symbol => priceMap.get(symbol))
              .filter((p): p is PriceData => p !== undefined && p.price > 0); // Only show prices that loaded

            setPrices(sortedPrices);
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
    <div className="flex min-h-screen bg-black [font-family:'Inter',sans-serif]">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Header */}
        <header className="bg-black/80 backdrop-blur border-b border-white/10 px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Market Ticker */}
            <div className="flex items-center gap-6 text-sm">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-green-400" />
                <span className="text-white/50">Live</span>
              </div>
              {prices.map((price, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="text-white/40">{price.symbol}</span>
                  <span className="text-white font-mono">
                    ${price.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              ))}
            </div>

            {/* User Section */}
            <div className="flex items-center gap-4">
              {/* Notification Icon */}
              <button className="relative p-2 rounded-lg hover:bg-white/5 transition-colors">
                <Bell className="w-5 h-5 text-white/50" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-white rounded-full"></span>
              </button>

              {/* User Profile Button */}
              <button className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors border border-white/10">
                <User className="w-5 h-5 text-white/60" />
              </button>

              {/* Wallet Address */}
              {walletAddress && (
                <button
                  onClick={copyAddress}
                  className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer group border border-white/10"
                  title="Click to copy full address"
                >
                  <Wallet className="w-5 h-5 text-white/60" />
                  <div className="text-left">
                    <p className="text-white font-mono text-sm">
                      {formatAddress(walletAddress)}
                    </p>
                    {subscription && (
                      <p className="text-xs text-white/50">
                        {subscription.tier.toUpperCase()} • Active
                      </p>
                    )}
                  </div>
                  {copied ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-white/40 group-hover:text-white/70 transition-colors" />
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
