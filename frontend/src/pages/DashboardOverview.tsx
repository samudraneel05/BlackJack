import { FC, useEffect, useState } from 'react';
import { Activity, Shield, AlertTriangle, Users, TrendingUp, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CursorGlow } from '../components/ui/cursor-glow';
import { GlowingEffect } from '../components/ui/glowing-effect';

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
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_URL || '';
        const response = await fetch(`${apiUrl}/api/analytics/stats`);
        if (response.ok) {
          const data = await response.json();
          // Map API data to stats if available
          if (data.success && data.stats) {
            // Backend now returns totalScanned and botsDetected directly
            const totalScanned = data.stats.totalScanned || 0;
            const botsDetected = data.stats.botsDetected || 0;
            const goodBots = data.stats.totalGoodBots || 0;
            const badBots = data.stats.totalBadBots || 0;
            
            setStats({
              totalScanned: totalScanned,
              botsDetected: botsDetected,
              badBots: badBots,
              goodBots: goodBots,
            });
            setLastUpdated(new Date());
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
        setRefreshing(false);
      }
    };

    const fetchData = async () => {
      await Promise.all([fetchStats(), fetchRecentDetections()]);
    };

    fetchData();
    
    // Refresh every 10 seconds for real-time updates
    const interval = setInterval(() => {
      fetchData();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const StatCard = ({ icon, label, value, sublabel }: any) => {
    // Handle undefined or null values
    const displayValue = value !== undefined && value !== null ? value : 0;

    return (
      <div className="relative rounded-xl isolate">
        <GlowingEffect spread={40} glow={true} disabled={false} proximity={100} inactiveZone={0.01} borderWidth={2} />
        <div className="relative bg-white/5 backdrop-blur border border-white/10 rounded-xl p-6 hover:border-cyan-500/30 transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-lg bg-white/5">
              {icon}
            </div>
          </div>
          <h3 className="text-3xl font-bold text-white mb-1">{displayValue.toLocaleString()}</h3>
          <p className="text-white/50 text-sm">{label}</p>
          {sublabel && <p className="text-xs text-white/30 mt-1">{sublabel}</p>}
        </div>
      </div>
    );
  };

  const handleManualRefresh = async () => {
    setRefreshing(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      
      const [statsResponse, goodBotsResponse, badBotsResponse] = await Promise.all([
        fetch(`${apiUrl}/api/analytics/stats`).then(r => r.json()),
        fetch(`${apiUrl}/api/analytics/bots/good`).then(r => r.json()),
        fetch(`${apiUrl}/api/analytics/bots/bad`).then(r => r.json()),
      ]);
      
      if (statsResponse.success && statsResponse.stats) {
        // Backend now returns totalScanned and botsDetected directly
        const totalScanned = statsResponse.stats.totalScanned || 0;
        const botsDetected = statsResponse.stats.botsDetected || 0;
        const goodBots = statsResponse.stats.totalGoodBots || 0;
        const badBots = statsResponse.stats.totalBadBots || 0;
        
        setStats({
          totalScanned: totalScanned,
          botsDetected: botsDetected,
          badBots: badBots,
          goodBots: goodBots,
        });
      }
      
      const allBots = [
        ...(goodBotsResponse.bots || []).slice(0, 3),
        ...(badBotsResponse.bots || []).slice(0, 2),
      ].sort((a, b) => b.detectedAt - a.detectedAt);
      
      setRecentDetections(allBots.slice(0, 5));
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error refreshing data:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  return (
    <div className="min-h-screen bg-black text-white p-8 space-y-8 [font-family:'Inter',sans-serif]">
      <CursorGlow />
      
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Bot Detection Dashboard</h1>
          <p className="text-white/50">Real-time monitoring and classification of blockchain traders</p>
          {lastUpdated && (
            <p className="text-xs text-white/30 mt-1">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>
        <button
          onClick={handleManualRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw className={`w-4 h-4 text-white/60 ${refreshing ? 'animate-spin' : ''}`} />
          <span className="text-white/80 text-sm font-medium">
            {refreshing ? 'Refreshing...' : 'Refresh'}
          </span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          icon={<Users className="w-6 h-6 text-white/70" />}
          label="Total Scanned"
          value={stats.totalScanned}
          sublabel="All analyzed wallets"
        />
        <StatCard
          icon={<Activity className="w-6 h-6 text-white/60" />}
          label="Bots Detected"
          value={stats.botsDetected}
          sublabel={`${stats.goodBots} good + ${stats.badBots} bad`}
        />
        <StatCard
          icon={<AlertTriangle className="w-6 h-6 text-white/50" />}
          label="Bad Bots"
          value={stats.badBots}
          sublabel="Manipulative & front-running"
        />
        <StatCard
          icon={<Shield className="w-6 h-6 text-white/50" />}
          label="Good Bots"
          value={stats.goodBots}
          sublabel="Market makers & arbitrage"
        />
      </div>

      {/* Classification Breakdown & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Classification Breakdown */}
        <div className="relative rounded-xl isolate">
          <GlowingEffect spread={40} glow={true} disabled={false} proximity={100} inactiveZone={0.01} borderWidth={2} />
          <div className="relative bg-white/5 backdrop-blur border border-white/10 rounded-xl p-6">
            <h2 className="text-xl font-bold mb-6">Classification Breakdown</h2>
            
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
                      <span className="text-white/60">Human</span>
                      <span className="text-white font-mono text-sm">{humans.toLocaleString()} ({humanPct}%)</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2">
                      <div className="bg-white/70 h-2 rounded-full" style={{ width: `${humanPct}%` }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white/60">Good Bot</span>
                      <span className="text-white font-mono text-sm">{goodBots.toLocaleString()} ({goodPct}%)</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2">
                      <div className="bg-white/50 h-2 rounded-full" style={{ width: `${goodPct}%` }}></div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white/60">Bad Bot</span>
                      <span className="text-white font-mono text-sm">{badBots.toLocaleString()} ({badPct}%)</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2">
                      <div className="bg-white/30 h-2 rounded-full" style={{ width: `${badPct}%` }}></div>
                    </div>
                  </div>

                  {pending > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-white/60">Pending</span>
                        <span className="text-white font-mono text-sm">{pending.toLocaleString()} ({pendingPct}%)</span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2">
                        <div className="bg-white/20 h-2 rounded-full" style={{ width: `${pendingPct}%` }}></div>
                      </div>
                    </div>
                  )}
                </>
              );
            })()}
          </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="relative rounded-xl isolate">
          <GlowingEffect spread={40} glow={true} disabled={false} proximity={100} inactiveZone={0.01} borderWidth={2} />
          <div className="relative bg-white/5 backdrop-blur border border-white/10 rounded-xl p-6">
            <h2 className="text-xl font-bold mb-6">Quick Actions</h2>
            
            <div className="space-y-4">
              <Link
                to="/scanner"
                className="block p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-white font-semibold mb-1">Scan Address</h3>
                    <p className="text-sm text-white/50">Analyze any address for bot behavior</p>
                  </div>
                  <TrendingUp className="w-5 h-5 text-white/50" />
                </div>
              </Link>

              <Link
                to="/detected-bots"
                className="block p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-white font-semibold mb-1">View All Detections</h3>
                    <p className="text-sm text-white/50">Browse complete list of detected bots</p>
                  </div>
                  <Shield className="w-5 h-5 text-white/50" />
                </div>
              </Link>

              <Link
                to="/live-feed"
                className="block p-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-white font-semibold mb-1">Live Trade Feed</h3>
                    <p className="text-sm text-white/50">Monitor blockchain trades in real-time</p>
                </div>
                <Activity className="w-5 h-5 text-white/50" />
              </div>
            </Link>
          </div>
          </div>
        </div>
      </div>

      {/* Recent Detections */}
      <div className="relative rounded-xl isolate">
        <GlowingEffect spread={40} glow={true} disabled={false} proximity={100} inactiveZone={0.01} borderWidth={2} />
        <div className="relative bg-white/5 backdrop-blur border border-white/10 rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold">Recent Detections</h2>
            <Link to="/detected-bots" className="text-white/50 hover:text-white/80 text-sm font-medium">
              View All →
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-8 text-white/50">Loading...</div>
          ) : recentDetections.length === 0 ? (
            <div className="text-center py-8 text-white/50">No recent detections</div>
          ) : (
            <div className="space-y-3">
              {recentDetections.map((bot, idx) => {
                const isBadBot = bot.category === 'bad' || bot.score >= 60;
                return (
                  <div
                    key={bot.address || bot.user || idx}
                    className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10"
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
                      <p className="text-xs text-white/50">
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
                    <p className="text-xs text-white/30 mt-1">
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
    </div>
  );
};

export default DashboardOverview;
