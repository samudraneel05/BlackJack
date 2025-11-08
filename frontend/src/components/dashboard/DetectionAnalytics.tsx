import { BarChart3, Target } from "lucide-react";
import { motion } from "motion/react";

interface DetectionStats {
  totalScanned: number;
  botsDetected: number;
  badBots: number;
  goodBots: number;
}

interface DetectionAnalyticsProps {
  stats: DetectionStats;
}

function ProgressBar({ 
  label, 
  value, 
  total, 
  color 
}: { 
  label: string; 
  value: number; 
  total: number; 
  color: string; 
}) {
  const percentage = total > 0 ? (value / total) * 100 : 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-white/60 text-sm [font-family:'Inter',sans-serif]">{label}</span>
        <span className="text-white font-mono text-sm">
          {value.toLocaleString()} ({percentage.toFixed(1)}%)
        </span>
      </div>
      <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, delay: 0.2 }}
          className={`h-2 rounded-full ${color}`}
        />
      </div>
    </div>
  );
}

export function DetectionAnalytics({ stats }: DetectionAnalyticsProps) {
  const humans = Math.max(0, stats.totalScanned - stats.botsDetected);
  const detectionRate = stats.totalScanned > 0 
    ? ((stats.botsDetected / stats.totalScanned) * 100).toFixed(1) 
    : '0.0';

  return (
    <div className="h-full flex flex-col p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <BarChart3 className="w-6 h-6 text-white/70" />
        <h3 className="text-lg font-bold text-white [font-family:'Inter',sans-serif]">
          Detection Analytics
        </h3>
      </div>
      
      {/* Detection Rate Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="mb-6 p-4 bg-white/5 border border-white/10 rounded-lg"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white/50 text-xs mb-1">Detection Rate</p>
            <p className="text-3xl font-bold text-white [font-family:'Inter',sans-serif]">
              {detectionRate}%
            </p>
          </div>
          <div className="p-3 bg-white/10 rounded-lg">
            <Target className="w-6 h-6 text-white/70" />
          </div>
        </div>
        <p className="text-white/30 text-xs mt-2">
          {stats.botsDetected.toLocaleString()} of {stats.totalScanned.toLocaleString()} wallets flagged
        </p>
      </motion.div>
      
      {/* Classification Breakdown */}
      <div className="flex-1 space-y-4">
        <h4 className="text-sm font-semibold text-white/70 [font-family:'Inter',sans-serif]">
          Classification Breakdown
        </h4>
        
        <ProgressBar 
          label="Human Traders"
          value={humans}
          total={stats.totalScanned}
          color="bg-white/70"
        />
        
        <ProgressBar 
          label="Good Bots"
          value={stats.goodBots}
          total={stats.totalScanned}
          color="bg-green-500"
        />
        
        <ProgressBar 
          label="Bad Bots"
          value={stats.badBots}
          total={stats.totalScanned}
          color="bg-red-500"
        />
      </div>
      
      {/* Summary Grid */}
      <div className="mt-6 pt-4 border-t border-white/10 grid grid-cols-3 gap-3">
        <div className="text-center">
          <p className="text-white/40 text-xs mb-1">Scanned</p>
          <p className="text-white font-bold text-lg">{stats.totalScanned.toLocaleString()}</p>
        </div>
        <div className="text-center">
          <p className="text-white/40 text-xs mb-1">Good</p>
          <p className="text-green-400 font-bold text-lg">{stats.goodBots.toLocaleString()}</p>
        </div>
        <div className="text-center">
          <p className="text-white/40 text-xs mb-1">Bad</p>
          <p className="text-red-400 font-bold text-lg">{stats.badBots.toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
}
