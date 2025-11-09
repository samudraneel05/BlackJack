import { motion } from "motion/react";
import { Activity, TrendingUp, TrendingDown } from "lucide-react";

interface Trade {
  id: string;
  address: string;
  pair: string;
  price: number;
  amount: number;
  timestamp: number;
  classification: 'good' | 'bad' | 'pending';
}

interface MiniActivityFeedProps {
  trades: Trade[];
}

function TradeItem({ trade, index }: { trade: Trade; index: number }) {
  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 4)}...${addr.slice(-4)}`;
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  };

  const isPositive = Math.random() > 0.5; // In real app, calculate from price change

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`flex items-center gap-3 p-3 rounded-lg border transition-all hover:bg-white/10 ${
        trade.classification === 'bad' 
          ? 'bg-red-500/5 border-red-500/20' 
          : 'bg-white/5 border-white/10'
      }`}
    >
      {/* Icon */}
      <div className={`p-2 rounded-lg ${
        trade.classification === 'bad' 
          ? 'bg-red-500/10' 
          : 'bg-white/10'
      }`}>
        {isPositive ? (
          <TrendingUp className={`w-4 h-4 ${
            trade.classification === 'bad' ? 'text-red-400' : 'text-green-400'
          }`} />
        ) : (
          <TrendingDown className={`w-4 h-4 ${
            trade.classification === 'bad' ? 'text-red-400' : 'text-orange-400'
          }`} />
        )}
      </div>
      
      {/* Trade info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-white/70 font-mono text-xs [font-family:'Inter',sans-serif]">
            {formatAddress(trade.address)}
          </p>
          <span className="text-white/40 text-xs">•</span>
          <p className="text-white/50 text-xs">{trade.pair}</p>
        </div>
        <p className="text-white/30 text-xs mt-0.5">
          {formatTime(trade.timestamp)}
        </p>
      </div>
      
      {/* Price */}
      <div className="text-right">
        <p className={`text-sm font-bold ${isPositive ? 'text-green-400' : 'text-orange-400'}`}>
          ${trade.price.toLocaleString()}
        </p>
        <p className="text-xs text-white/40">
          {trade.amount.toFixed(2)}
        </p>
      </div>
    </motion.div>
  );
}

export function MiniActivityFeed({ trades }: MiniActivityFeedProps) {
  if (!trades || trades.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-white/50 p-8">
        <Activity className="w-16 h-16 mb-4 opacity-30" />
        <p className="text-lg font-medium [font-family:'Inter',sans-serif]">No Recent Activity</p>
        <p className="text-sm text-white/30 mt-2">Waiting for trades...</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Activity className="w-6 h-6 text-white/70" />
          <h3 className="text-lg font-bold text-white [font-family:'Inter',sans-serif]">
            Live Activity
          </h3>
        </div>
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex items-center gap-2 text-sm text-white/50"
        >
          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
          <span className="font-medium">LIVE</span>
        </motion.div>
      </div>
      
      {/* Trades list */}
      <div className="flex-1 space-y-2 overflow-y-auto pr-2">
        {trades.slice(0, 10).map((trade, index) => (
          <TradeItem key={trade.id} trade={trade} index={index} />
        ))}
      </div>
      
      {/* Footer stats */}
      <div className="mt-4 pt-4 border-t border-white/10 grid grid-cols-2 gap-4">
        <div>
          <p className="text-white/40 text-xs mb-1">Total Trades</p>
          <p className="text-white font-bold text-lg">{trades.length}</p>
        </div>
        <div>
          <p className="text-white/40 text-xs mb-1">Flagged</p>
          <p className="text-red-400 font-bold text-lg">
            {trades.filter(t => t.classification === 'bad').length}
          </p>
        </div>
      </div>
    </div>
  );
}
