import { useEffect, useState } from 'react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { RefreshCw, Activity, BarChart3, LineChart as LineChartIcon } from 'lucide-react';

interface PriceData {
  asset: string;
  price: number;
  change: number;
  confidence: number;
  history: { time: string; price: number }[];
}

// Map symbols to readable asset names
const ASSET_NAMES: Record<string, string> = {
  'BTC/USD': 'BTC',
  'ETH/USD': 'ETH',
  'SOL/USD': 'SOL',
  'BTCUSD': 'BTC',
  'ETHUSD': 'ETH',
  'SOLUSD': 'SOL',
};

type ChartType = 'line' | 'area' | 'bar';

export default function MarketData() {
  const [priceData, setPriceData] = useState<PriceData[]>([]);
  const [priceHistory, setPriceHistory] = useState<Record<string, { time: string; price: number }[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [chartType, setChartType] = useState<ChartType>('area');

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        setError(null);
        const apiUrl = import.meta.env.VITE_API_URL || '';
        const response = await fetch(`${apiUrl}/api/analytics/prices`, {
          headers: {
            'Content-Type': 'application/json',
          },
        });
        if (!response.ok) throw new Error('Failed to fetch prices');
        const data = await response.json();
        
        console.log('API Response:', data);
        
        // API returns { success: true, prices: [...], timestamp: ... }
        const pricesArray = data.prices || [];
        console.log('Prices array:', pricesArray);
        
        // Update price history for charts with timestamp
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit', 
          second: '2-digit',
          hour12: false 
        });
        
        setPriceHistory(prevHistory => {
          const newHistory = { ...prevHistory };

          // Transform Pyth data to display format
          const transformed: PriceData[] = pricesArray
            .filter((priceInfo: any) => {
              // Filter out invalid data
              const hasPrice = priceInfo.price || priceInfo.formattedPrice;
              const hasSymbol = priceInfo.symbol;
              return hasPrice && hasSymbol;
            })
            .map((priceInfo: any) => {
              // Get asset name from symbol (e.g., "BTC/USD" -> "BTC")
              const asset = ASSET_NAMES[priceInfo.symbol] || priceInfo.symbol.split('/')[0];
              
              console.log(`Processing ${asset} (${priceInfo.symbol}):`, priceInfo);
              
              // Initialize history array if needed
              if (!newHistory[asset]) {
                newHistory[asset] = [];
              }
              
              // Add new price point at the end (right side)
              const priceValue = parseFloat(priceInfo.price) || parseFloat(priceInfo.formattedPrice) || 0;
              newHistory[asset] = [...newHistory[asset], { time: timeString, price: priceValue }];
              
              // Keep only last 30 data points for smooth scrolling
              if (newHistory[asset].length > 30) {
                newHistory[asset] = newHistory[asset].slice(-30);
              }
              
              // Calculate price change
              const history = newHistory[asset];
              const change = history.length > 1 
                ? ((priceValue - history[0].price) / history[0].price) * 100 
                : 0;

              return {
                asset,
                price: priceValue,
                change,
                confidence: parseFloat(priceInfo.confidence) || 0,
                history: [...history],
              };
            })
            .sort((a: PriceData, b: PriceData) => {
              // Sort BTC, ETH, SOL, then others
              const order = ['BTC', 'ETH', 'SOL'];
              const aIndex = order.indexOf(a.asset);
              const bIndex = order.indexOf(b.asset);
              if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
              if (aIndex !== -1) return -1;
              if (bIndex !== -1) return 1;
              return a.asset.localeCompare(b.asset);
            });

          console.log('Transformed data count:', transformed.length);
          console.log('Transformed assets:', transformed.map(t => t.asset));
          setPriceData(transformed);
          return newHistory;
        });
        setLoading(false);
      } catch (err: any) {
        console.error('Error fetching prices:', err);
        setError(err.message || 'Error fetching prices');
        setLoading(false);
      }
    };

    // Initial fetch
    fetchPrices();
    
    // Auto-refresh every 3 seconds for smoother updates
    const interval = setInterval(fetchPrices, 3000);
    
    return () => clearInterval(interval);
  }, []); // Empty dependency array to avoid recreating interval

  if (loading) return (
    <div className="flex items-center justify-center p-8">
      <RefreshCw className="w-6 h-6 text-cyan-400 animate-spin mr-2" />
      <span className="text-white">Loading live prices from Pyth Network...</span>
    </div>
  );
  
  if (error) return (
    <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-6">
      <p className="text-red-400">Error: {error}</p>
      <p className="text-sm text-slate-400 mt-2">Make sure backend is running on port 3000</p>
    </div>
  );

  const renderChart = (data: PriceData) => {
    const chartProps = {
      data: data.history,
      margin: { top: 10, right: 10, left: 0, bottom: 5 }
    };

    const tooltipStyle = {
      contentStyle: {
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: '8px',
      },
      labelStyle: { color: 'rgba(255, 255, 255, 0.7)' }
    };

    switch (chartType) {
      case 'area':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart {...chartProps}>
              <defs>
                <linearGradient id={`gradient-${data.asset}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ffffff" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#ffffff" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" opacity={0.5} />
              <XAxis 
                dataKey="time" 
                stroke="rgba(255, 255, 255, 0.3)" 
                fontSize={9}
                interval="preserveStartEnd"
                tickFormatter={(value) => value.split(':').slice(1).join(':')}
              />
              <YAxis domain={['auto', 'auto']} stroke="rgba(255, 255, 255, 0.3)" fontSize={9} />
              <Tooltip {...tooltipStyle} />
              <Area 
                type="monotone" 
                dataKey="price" 
                stroke="#ffffff" 
                strokeWidth={1.5}
                fill={`url(#gradient-${data.asset})`}
                animationDuration={800}
                animationEasing="ease-in-out"
                isAnimationActive={true}
              />
            </AreaChart>
          </ResponsiveContainer>
        );
      
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" opacity={0.5} />
              <XAxis 
                dataKey="time" 
                stroke="rgba(255, 255, 255, 0.3)" 
                fontSize={9}
                interval="preserveStartEnd"
                tickFormatter={(value) => value.split(':').slice(1).join(':')}
              />
              <YAxis domain={['auto', 'auto']} stroke="rgba(255, 255, 255, 0.3)" fontSize={9} />
              <Tooltip {...tooltipStyle} />
              <Bar 
                dataKey="price" 
                fill="rgba(255, 255, 255, 0.2)"
                radius={[4, 4, 0, 0]}
                animationDuration={800}
                animationEasing="ease-in-out"
                isAnimationActive={true}
              />
            </BarChart>
          </ResponsiveContainer>
        );
      
      case 'line':
      default:
        return (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart {...chartProps}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" opacity={0.5} />
              <XAxis 
                dataKey="time" 
                stroke="rgba(255, 255, 255, 0.3)" 
                fontSize={9}
                interval="preserveStartEnd"
                tickFormatter={(value) => value.split(':').slice(1).join(':')}
              />
              <YAxis domain={['auto', 'auto']} stroke="rgba(255, 255, 255, 0.3)" fontSize={9} />
              <Tooltip {...tooltipStyle} />
              <Line 
                type="monotone" 
                dataKey="price" 
                stroke="#ffffff" 
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 4, fill: '#ffffff' }}
                animationDuration={800}
                animationEasing="ease-in-out"
                isAnimationActive={true}
              />
            </LineChart>
          </ResponsiveContainer>
        );
    }
  };

  return (
    <div className="h-full flex flex-col gap-4">
      {/* Header with Chart Type Selector */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <div>
            <p className="text-sm font-medium text-white [font-family:'Inter',sans-serif]">Live Market Data</p>
            <p className="text-xs text-white/40">Pyth Network • Updates every 5s</p>
          </div>
        </div>
        
        {/* Chart Type Selector */}
        <div className="flex items-center gap-1.5 bg-white/5 rounded-lg p-1">
          <button
            onClick={() => setChartType('line')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-all ${
              chartType === 'line' 
                ? 'bg-white/10 text-white border border-white/20' 
                : 'text-white/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            Line
          </button>
          <button
            onClick={() => setChartType('area')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-all ${
              chartType === 'area' 
                ? 'bg-white/10 text-white border border-white/20' 
                : 'text-white/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <LineChartIcon className="w-3.5 h-3.5" />
            Area
          </button>
          <button
            onClick={() => setChartType('bar')}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-medium transition-all ${
              chartType === 'bar' 
                ? 'bg-white/10 text-white border border-white/20' 
                : 'text-white/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            Bar
          </button>
        </div>
      </div>
      
      {/* Price Cards Grid - Optimized for expanded space */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 min-h-0 overflow-y-auto">
        {priceData.length === 0 && !loading && (
          <div className="col-span-full text-center text-white/50 py-8">
            No price data available
          </div>
        )}
        {priceData.map((data) => (
          <div key={data.asset} className="bg-white/5 backdrop-blur border border-white/10 rounded-lg overflow-hidden hover:border-white/20 hover:bg-white/[0.07] transition-all flex flex-col">
            {/* Card Header - Compact */}
            <div className="p-4 pb-3 border-b border-white/10 shrink-0">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-bold text-white [font-family:'Inter',sans-serif]">{data.asset}/USD</h3>
              </div>
              
              <div>
                <div className="text-3xl font-mono font-bold text-white mb-1 [font-family:'Inter',sans-serif]">
                  ${data.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="flex items-center gap-2 text-xs text-white/40">
                  <span>Confidence: ±${data.confidence.toFixed(2)}</span>
                  <span>•</span>
                  <span>{data.history.length} pts</span>
                </div>
              </div>
            </div>
            
            {/* Chart - Takes remaining space */}
            <div className="flex-1 p-3 bg-black/20 min-h-0">
              <div className="h-full w-full">
                {renderChart(data)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
