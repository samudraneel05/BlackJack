import { motion } from "motion/react";
import { AlertTriangle, Shield } from "lucide-react";

interface Bot {
  address: string;
  category: string;
  score: number;
  detectedAt?: number;
  signals?: string[];
}

interface ThreatMonitorProps {
  threats: Bot[];
}

function PulsingDot({ severity }: { severity: 'critical' | 'high' | 'medium' }) {
  const colors = {
    critical: 'bg-red-500',
    high: 'bg-orange-500',
    medium: 'bg-yellow-500',
  };

  return (
    <div className="relative flex h-3 w-3">
      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full ${colors[severity]} opacity-75`}></span>
      <span className={`relative inline-flex rounded-full h-3 w-3 ${colors[severity]}`}></span>
    </div>
  );
}

function ThreatItem({ bot, index }: { bot: Bot; index: number }) {
  const formatAddress = (addr: string | undefined) => {
    if (!addr || addr.length < 10) return addr || 'Unknown';
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const getSeverity = (score: number): 'critical' | 'high' | 'medium' => {
    if (score >= 80) return 'critical';
    if (score >= 60) return 'high';
    return 'medium';
  };

  const severity = getSeverity(bot.score);
  const timeAgo = bot.detectedAt 
    ? Math.floor((Date.now() - bot.detectedAt) / 1000 / 60) 
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className="flex items-center gap-4 p-4 bg-white/5 rounded-lg border border-white/10 hover:border-red-500/30 hover:bg-white/10 transition-all group"
    >
      {/* Pulsing indicator */}
      <PulsingDot severity={severity} />
      
      {/* Bot info */}
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <p className="text-white font-mono text-sm [font-family:'Inter',sans-serif]">
            {formatAddress(bot.address)}
          </p>
          <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
            severity === 'critical' ? 'bg-red-500/20 text-red-400' :
            severity === 'high' ? 'bg-orange-500/20 text-orange-400' :
            'bg-yellow-500/20 text-yellow-400'
          }`}>
            {severity.toUpperCase()}
          </span>
        </div>
        <p className="text-xs text-white/50 [font-family:'Inter',sans-serif]">
          {bot.signals?.[0] || 'Suspicious trading pattern detected'}
        </p>
        {timeAgo > 0 && (
          <p className="text-xs text-white/30 mt-1">
            {timeAgo}m ago
          </p>
        )}
      </div>
      
      {/* Score */}
      <div className="text-right">
        <p className="text-2xl font-bold text-red-400 [font-family:'Inter',sans-serif]">
          {bot.score}
        </p>
        <p className="text-xs text-white/40">Risk Score</p>
      </div>
    </motion.div>
  );
}

export function ThreatMonitor({ threats }: ThreatMonitorProps) {
  if (!threats || threats.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-white/50 p-8">
        <Shield className="w-16 h-16 mb-4 opacity-30" />
        <p className="text-lg font-medium [font-family:'Inter',sans-serif]">No Active Threats</p>
        <p className="text-sm text-white/30 mt-2">System is secure</p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-6 h-6 text-red-400" />
          <h3 className="text-lg font-bold text-white [font-family:'Inter',sans-serif]">
            Active Threats
          </h3>
        </div>
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex items-center gap-2 text-sm text-red-400"
        >
          <span className="w-2 h-2 bg-red-500 rounded-full"></span>
          <span className="font-medium">LIVE</span>
        </motion.div>
      </div>
      
      {/* Threats list */}
      <div className="flex-1 space-y-3 overflow-y-auto pr-2">
        {threats.slice(0, 5).map((bot, index) => (
          <ThreatItem key={bot.address} bot={bot} index={index} />
        ))}
      </div>
      
      {/* Footer stats */}
      <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-sm">
        <span className="text-white/50">Total Threats Detected</span>
        <span className="text-white font-bold text-lg">{threats.length}</span>
      </div>
    </div>
  );
}
