import { FC, useEffect, useState } from 'react';
import { Activity, Pause, Play, Clock, TrendingUp } from 'lucide-react';

interface TradeData {
  id: string;
  address: string;
  pair: string;
  price: number;
  amount: number;
  timestamp: number;
  reactionTime: number;
  classification: 'good' | 'bad' | 'pending';
}

const LiveFeedPage: FC = () => {
  const [trades, setTrades] = useState<TradeData[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  const [filter, setFilter] = useState<'all' | 'flagged' | 'suspicious'>('all');
  const [stats, setStats] = useState({
    totalTrades: 0,
    flagged: 0,
    avgReaction: '0ms',
    badBots: 0,
  });
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Fetch real bot data and price feeds from backend
  const fetchBots = async () => {
    try {
      const [botsResponse, pricesResponse] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_URL}/api/analytics/activity/recent?limit=50`),
        fetch(`${import.meta.env.VITE_API_URL}/api/analytics/prices`)
      ]);
      
      const data = await botsResponse.json();
      const pricesData = await pricesResponse.json();
      
      // Get REAL ETH price from Pyth Network - parse to number
      const rawPrice = pricesData.prices?.[0]?.formattedPrice || pricesData.prices?.[0]?.price || 0;
      const ethPrice = typeof rawPrice === 'string' ? parseFloat(rawPrice.replace(/[$,]/g, '')) : Number(rawPrice);
      
      if (data && data.bots) {
        const formattedTrades = data.bots.map((bot: any) => ({
          id: bot.walletAddress,
          address: bot.walletAddress,
          pair: 'ETH/USD',
          price: ethPrice, // REAL ETH price from Pyth Network  
          amount: bot.liquidityProvided || 0, // REAL liquidity from bot analysis
          timestamp: new Date(bot.detectedAt).getTime(),
          reactionTime: (bot.botScore * 10) || 0, // Use bot score as proxy for reaction time
          classification: bot.category === 'HUMAN' ? 'good' : bot.category === 'BAD_BOT' ? 'bad' : 'pending',
        }));
        setTrades(formattedTrades);
        setLastUpdate(new Date());
        
        // Update stats
        setStats({
          totalTrades: data.bots.length,
          flagged: data.bots.filter((b: any) => b.isFlagged).length,
          avgReaction: `${Math.round(data.bots.reduce((acc: number, b: any) => acc + (b.botScore * 10 || 0), 0) / data.bots.length) || 0}ms`,
          badBots: data.bots.filter((b: any) => b.category === 'BAD_BOT').length,
        });
      }
    } catch (error) {
      console.error('Error fetching bot data:', error);
    }
  };

  useEffect(() => {
    // Initial fetch
    fetchBots();

    // Poll for updates every 5 seconds if not paused
    if (!isPaused) {
      const interval = setInterval(() => {
        fetchBots();
      }, 5000);

      return () => clearInterval(interval);
    }
  }, [isPaused]);

  const filteredTrades = trades.filter(trade => {
    if (filter === 'all') return true;
    if (filter === 'flagged') return trade.classification === 'bad';
    if (filter === 'suspicious') return trade.reactionTime < 200;
    return true;
  });

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    });
  };

  const formatAddress = (addr: string) => {
    return addr;
  };

  return (
    <div className="p-8 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-8 h-8 text-cyan-400" />
            <h1 className="text-3xl font-bold text-white">Live Trade Feed</h1>
          </div>
          <p className="text-slate-400">
            <span className="text-cyan-400 font-semibold">{stats.totalTrades} wallets</span> • 
            <span className="text-green-400 ml-2">● Live</span> • 
            <span className="text-xs ml-2">Updated: {lastUpdate.toLocaleTimeString()}</span>
          </p>
        </div>

        {/* Pause Button */}
        <button
          onClick={() => setIsPaused(!isPaused)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
            isPaused
              ? 'bg-green-500/20 text-green-400 border border-green-500/50'
              : 'bg-red-500/20 text-red-400 border border-red-500/50'
          }`}
        >
          {isPaused ? (
            <>
              <Play className="w-4 h-4" />
              Resume
            </>
          ) : (
            <>
              <Pause className="w-4 h-4" />
              Pause
            </>
          )}
        </button>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-800/40 backdrop-blur border border-slate-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm mb-1">Total Trades</p>
              <p className="text-2xl font-bold text-white">{stats.totalTrades}</p>
            </div>
            <Activity className="w-8 h-8 text-blue-400" />
          </div>
        </div>

        <div className="bg-slate-800/40 backdrop-blur border border-slate-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm mb-1">Flagged</p>
              <p className="text-2xl font-bold text-white">{stats.flagged}</p>
            </div>
            <TrendingUp className="w-8 h-8 text-red-400" />
          </div>
        </div>

        <div className="bg-slate-800/40 backdrop-blur border border-slate-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm mb-1">Avg Reaction</p>
              <p className="text-2xl font-bold text-white">{stats.avgReaction}</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-400" />
          </div>
        </div>

        <div className="bg-slate-800/40 backdrop-blur border border-slate-700 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm mb-1">Bad Bots</p>
              <p className="text-2xl font-bold text-white">{stats.badBots}</p>
            </div>
            <Activity className="w-8 h-8 text-red-400" />
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-slate-800/40 backdrop-blur border border-slate-700 rounded-lg p-1 inline-flex gap-1">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
            filter === 'all'
              ? 'bg-cyan-500 text-white'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          All Wallets ({trades.length})
        </button>
        <button
          onClick={() => setFilter('flagged')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
            filter === 'flagged'
              ? 'bg-red-500 text-white'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Flagged Only ({filteredTrades.filter(t => t.classification === 'bad').length})
        </button>
        <button
          onClick={() => setFilter('suspicious')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
            filter === 'suspicious'
              ? 'bg-yellow-500 text-white'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Suspicious (&lt;200ms) ({filteredTrades.filter(t => t.reactionTime < 200).length})
        </button>
      </div>

      {/* Live Feed Info Banner */}
      <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
            <Activity className="w-5 h-5 text-cyan-400" />
          </div>
          <p className="text-cyan-400 text-sm font-medium">
            Live feed active • Updates every few seconds
          </p>
        </div>
      </div>

      {/* Trade Feed */}
      <div className="bg-slate-800/40 backdrop-blur border border-slate-700 rounded-xl overflow-hidden">
        <div className="max-h-[600px] overflow-y-auto">
          {filteredTrades.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Waiting for wallet data...</p>
              <p className="text-xs mt-2">Make sure backend is running and has detected some wallets</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-700">
              {filteredTrades.map((trade) => (
                <div
                  key={trade.id}
                  className={`p-4 hover:bg-slate-700/30 transition-all ${
                    trade.classification === 'bad' ? 'bg-red-500/5 border-l-4 border-red-500' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    {/* Left: Address & Pair */}
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="text-white font-mono text-sm mb-1">
                          {formatAddress(trade.address)}
                        </p>
                        <p className="text-xs text-slate-400">{trade.pair}</p>
                      </div>
                    </div>

                    {/* Middle: Trade Details */}
                    <div className="text-center">
                      <p className="text-white font-mono text-sm">
                        {trade.amount < 0.0001 
                          ? `${trade.amount.toExponential(2)} ETH @ $${trade.price.toFixed(2)}`
                          : `${trade.amount.toFixed(6)} ETH @ $${trade.price.toFixed(2)}`
                        }
                      </p>
                      <p className="text-xs text-slate-400">
                        Bot Score: {trade.reactionTime.toFixed(0)}
                      </p>
                    </div>

                    {/* Right: Classification & Time */}
                    <div className="text-right flex items-center gap-3">
                      <div>
                        <p className="text-xs text-slate-500 mb-1">
                          {formatTime(trade.timestamp)}
                        </p>
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            trade.classification === 'bad'
                              ? 'bg-red-500/20 text-red-400'
                              : trade.classification === 'good'
                              ? 'bg-green-500/20 text-green-400'
                              : 'bg-yellow-500/20 text-yellow-400'
                          }`}
                        >
                          {trade.classification === 'bad'
                            ? 'Bad Bot'
                            : trade.classification === 'good'
                            ? 'Human'
                            : 'Suspicious'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LiveFeedPage;
