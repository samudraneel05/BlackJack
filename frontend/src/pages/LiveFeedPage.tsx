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
    totalTrades: 4,
    flagged: 1,
    avgReaction: '990ms',
    badBots: 1,
  });

  useEffect(() => {
    // Simulate live trade feed
    const generateMockTrade = (): TradeData => {
      const pairs = ['WETH', 'USDC', 'DAI'];
      const addresses = [
        '0x742d...bED1',
        '0x3f5G...f0bE',
        '0x78e8...D12h',
      ];
      
      return {
        id: Math.random().toString(36).substring(7),
        address: addresses[Math.floor(Math.random() * addresses.length)],
        pair: pairs[Math.floor(Math.random() * pairs.length)],
        price: Math.random() * 5000 + 1000,
        amount: Math.random() * 10,
        timestamp: Date.now(),
        reactionTime: Math.random() * 1000,
        classification: Math.random() > 0.7 ? 'bad' : Math.random() > 0.5 ? 'good' : 'pending',
      };
    };

    if (!isPaused) {
      const interval = setInterval(() => {
        setTrades(prev => [generateMockTrade(), ...prev].slice(0, 50));
      }, 3000);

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
            <span className="text-cyan-400 font-semibold">{stats.totalTrades} trades</span> • Live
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
          All Trades ({trades.length})
        </button>
        <button
          onClick={() => setFilter('flagged')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
            filter === 'flagged'
              ? 'bg-red-500 text-white'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Flagged Only (1)
        </button>
        <button
          onClick={() => setFilter('suspicious')}
          className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
            filter === 'suspicious'
              ? 'bg-yellow-500 text-white'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Suspicious (&lt;200ms) (1)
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
              <p>Waiting for trades...</p>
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
                        {trade.pair === 'USDC' 
                          ? `${trade.amount.toFixed(4)} @ $${trade.price.toFixed(2)}`
                          : `${trade.amount.toFixed(4)} @ $${trade.price.toFixed(2)}`
                        }
                      </p>
                      <p className="text-xs text-slate-400">
                        Reaction: {trade.reactionTime.toFixed(0)}ms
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
                            ? 'Good Bot'
                            : 'Pending'}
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
