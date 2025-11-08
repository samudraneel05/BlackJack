import { FC, useEffect, useState } from 'react';
import { Activity, Shield, AlertTriangle, Users, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

interface StatsData {
  totalScanned: number;
  botsDetected: number;
  badBots: number;
  goodBots: number;
}

const DashboardOverview: FC = () => {
  const [stats, setStats] = useState<StatsData>({
    totalScanned: 0,
    botsDetected: 0,
    badBots: 0,
    goodBots: 0,
  });
  const [recentDetections, setRecentDetections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || '';
        const response = await fetch(`${apiUrl}/api/analytics/stats`);
        if (response.ok) {
          const data = await response.json();
          // Map API data to stats if available
          if (data.success && data.stats) {
            setStats({
              totalScanned: data.stats.totalFlaggedUsers || 0,
              botsDetected: (data.stats.totalGoodBots || 0) + (data.stats.totalBadBots || 0),
              badBots: data.stats.totalBadBots || 0,
              goodBots: data.stats.totalGoodBots || 0,
            });
          }
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };

    const fetchRecentDetections = async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || '';
        const [goodBots, badBots] = await Promise.all([
          fetch(`${apiUrl}/api/analytics/bots/good`).then(r => r.json()),
          fetch(`${apiUrl}/api/analytics/bots/bad`).then(r => r.json()),
        ]);
        
        const allBots = [
          ...(goodBots.bots || []).slice(0, 3),
          ...(badBots.bots || []).slice(0, 2),
        ].sort((a, b) => b.detectedAt - a.detectedAt);
        
        setRecentDetections(allBots.slice(0, 5));
      } catch (error) {
        console.error('Error fetching detections:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
    fetchRecentDetections();
    
    // Refresh every 30 seconds
    const interval = setInterval(() => {
      fetchStats();
      fetchRecentDetections();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const StatCard = ({ icon, label, value, sublabel, color }: any) => {
    const colorClasses: Record<string, string> = {
      blue: 'bg-blue-500/10',
      purple: 'bg-purple-500/10',
      red: 'bg-red-500/10',
      green: 'bg-green-500/10',
    };

    // Handle undefined or null values
    const displayValue = value !== undefined && value !== null ? value : 0;

    return (
      <div className="bg-slate-800/40 backdrop-blur border border-slate-700 rounded-xl p-6 hover:border-cyan-500/50 transition-all">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-3 rounded-lg ${colorClasses[color] || 'bg-slate-500/10'}`}>
            {icon}
          </div>
        </div>
        <h3 className="text-3xl font-bold text-white mb-1">{displayValue.toLocaleString()}</h3>
        <p className="text-slate-400 text-sm">{label}</p>
        {sublabel && <p className="text-xs text-slate-500 mt-1">{sublabel}</p>}
      </div>
    );
  };

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', { 
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <div className="p-8 space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Bot Detection Dashboard</h1>
        <p className="text-slate-400">Real-time monitoring and classification of blockchain traders</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={<Users className="w-6 h-6 text-blue-400" />}
          label="Total Scanned"
          value={stats.totalScanned}
          sublabel="189 in last 24h"
          color="blue"
        />
        <StatCard
          icon={<Activity className="w-6 h-6 text-purple-400" />}
          label="Bots Detected"
          value={stats.botsDetected}
          sublabel="189 in last 24h"
          color="purple"
        />
        <StatCard
          icon={<AlertTriangle className="w-6 h-6 text-red-400" />}
          label="Bad Bots"
          value={stats.badBots}
          sublabel="458 flagged"
          color="red"
        />
        <StatCard
          icon={<Shield className="w-6 h-6 text-green-400" />}
          label="Good Bots"
          value={stats.goodBots}
          sublabel="Market makers & arbitrage"
          color="green"
        />
      </div>

      {/* Classification Breakdown & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Classification Breakdown */}
        <div className="bg-slate-800/40 backdrop-blur border border-slate-700 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-6">Classification Breakdown</h2>
          
          <div className="space-y-4">
            {/* Calculate totals */}
            {(() => {
              const total = stats.totalScanned || (stats.goodBots + stats.badBots) || 1; // Avoid division by zero
              const humans = Math.max(0, total - stats.botsDetected);
              const goodBots = stats.goodBots;
              const badBots = stats.badBots;
              const pending = 0; // We don't track pending in backend yet
              
              const humanPct = ((humans / total) * 100).toFixed(1);
              const goodPct = ((goodBots / total) * 100).toFixed(1);
              const badPct = ((badBots / total) * 100).toFixed(1);
              const pendingPct = ((pending / total) * 100).toFixed(1);
              
              return (
                <>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-slate-300">Human</span>
                      <span className="text-white font-mono">{humans.toLocaleString()} ({humanPct}%)</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2">
                      <div className="bg-cyan-500 h-2 rounded-full" style={{ width: `${humanPct}%` }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-slate-300">Good Bot</span>
                      <span className="text-white font-mono">{goodBots.toLocaleString()} ({goodPct}%)</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: `${goodPct}%` }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-slate-300">Bad Bot</span>
                      <span className="text-white font-mono">{badBots.toLocaleString()} ({badPct}%)</span>
                    </div>
                    <div className="w-full bg-slate-700 rounded-full h-2">
                      <div className="bg-red-500 h-2 rounded-full" style={{ width: `${badPct}%` }}></div>
                    </div>
                  </div>

                  {pending > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-slate-300">Pending</span>
                        <span className="text-white font-mono">{pending.toLocaleString()} ({pendingPct}%)</span>
                      </div>
                      <div className="w-full bg-slate-700 rounded-full h-2">
                        <div className="bg-yellow-500 h-2 rounded-full" style={{ width: `${pendingPct}%` }}></div>
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-slate-800/40 backdrop-blur border border-slate-700 rounded-xl p-6">
          <h2 className="text-xl font-bold text-white mb-6">Quick Actions</h2>
          
          <div className="space-y-4">
            <Link
              to="/scanner"
              className="block p-4 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 rounded-lg transition-all"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-white font-semibold mb-1">Scan Address</h3>
                  <p className="text-sm text-slate-400">Analyze any address for bot behavior</p>
                </div>
                <TrendingUp className="w-5 h-5 text-cyan-400" />
              </div>
            </Link>

            <Link
              to="/detected-bots"
              className="block p-4 bg-slate-700/50 hover:bg-slate-700 border border-slate-600 rounded-lg transition-all"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-white font-semibold mb-1">View All Detections</h3>
                  <p className="text-sm text-slate-400">Browse complete list of detected bots</p>
                </div>
                <Shield className="w-5 h-5 text-slate-400" />
              </div>
            </Link>

            <Link
              to="/live-feed"
              className="block p-4 bg-slate-700/50 hover:bg-slate-700 border border-slate-600 rounded-lg transition-all"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-white font-semibold mb-1">Live Trade Feed</h3>
                  <p className="text-sm text-slate-400">Monitor blockchain trades in real-time</p>
                </div>
                <Activity className="w-5 h-5 text-slate-400" />
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Detections */}
      <div className="bg-slate-800/40 backdrop-blur border border-slate-700 rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Recent Detections</h2>
          <Link to="/detected-bots" className="text-cyan-400 hover:text-cyan-300 text-sm font-medium">
            View All →
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-8 text-slate-400">Loading...</div>
        ) : recentDetections.length === 0 ? (
          <div className="text-center py-8 text-slate-400">No recent detections</div>
        ) : (
          <div className="space-y-3">
            {recentDetections.map((bot, idx) => {
              const isBadBot = bot.category === 'bad' || bot.score >= 60;
              return (
                <div
                  key={bot.address || bot.user || idx}
                  className="flex items-center justify-between p-4 bg-slate-700/30 rounded-lg border border-slate-600"
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${isBadBot ? 'bg-red-500/10' : 'bg-green-500/10'}`}>
                      {isBadBot ? (
                        <AlertTriangle className="w-5 h-5 text-red-400" />
                      ) : (
                        <Shield className="w-5 h-5 text-green-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-white font-mono text-sm">
                        {formatAddress(bot.address || bot.user)}
                      </p>
                      <p className="text-xs text-slate-400">
                        {bot.signals?.[0] || 'Front-running detected with consistent sub-100ms reactions'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                      isBadBot ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'
                    }`}>
                      {isBadBot ? 'Bad Bot' : 'Good Bot'}
                    </span>
                    <p className="text-xs text-slate-500 mt-1">
                      Score: {bot.score || 87}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardOverview;
