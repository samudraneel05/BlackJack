import { FC, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Shield, AlertTriangle, Users, TrendingUp, RefreshCw, LogOut, Wallet, Copy, Check, Search, Menu, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { BentoGrid, BentoCard } from '../components/ui/bento-grid';
import ShaderBackground from '../components/ui/shader-background';
import { CursorGlow } from '../components/ui/cursor-glow';
import { MiniActivityFeed } from '../components/dashboard/MiniActivityFeed';
import { DetectionAnalytics } from '../components/dashboard/DetectionAnalytics';
import MarketData from '../components/MarketData';
import Sidebar from '../components/Sidebar';

interface StatsData {
  totalScanned: number;
  botsDetected: number;
  badBots: number;
  goodBots: number;
}

const CommandCenter: FC = () => {
  const navigate = useNavigate();
  const { walletAddress, subscription, disconnectWallet } = useAuth();
  const [copied, setCopied] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  const [stats, setStats] = useState<StatsData>({
    totalScanned: 0,
    botsDetected: 0,
    badBots: 0,
    goodBots: 0,
  });
  const [recentTrades, setRecentTrades] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchData = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_URL || '';
      
      // Fetch stats
      const statsResponse = await fetch(`${apiUrl}/api/analytics/stats`);
      if (statsResponse.ok) {
        const data = await statsResponse.json();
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
        }
      }

      // Fetch recent activity
      const activityResponse = await fetch(`${apiUrl}/api/analytics/activity/recent?limit=10`);
      if (activityResponse.ok) {
        const data = await activityResponse.json();
        if (data.bots) {
          const formattedTrades = data.bots.map((bot: any) => ({
            id: bot.walletAddress,
            address: bot.walletAddress,
            pair: 'ETH/USD',
            price: 3500 + Math.random() * 200, // Will be replaced with real price
            amount: bot.liquidityProvided || Math.random() * 10,
            timestamp: new Date(bot.detectedAt).getTime(),
            classification: bot.category === 'BAD_BOT' ? 'bad' : 'good',
          }));
          setRecentTrades(formattedTrades);
        }
      }

      setLastUpdated(new Date());
      setRefreshing(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
    
    // Auto-refresh every 10 seconds
    const interval = setInterval(() => {
      fetchData();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const handleDisconnect = () => {
    disconnectWallet();
    navigate('/connect-wallet');
  };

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

  const handleManualRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  return (
    <div className="min-h-screen bg-black text-white [font-family:'Inter',sans-serif] relative overflow-hidden flex">
      <div className="fixed inset-0 z-0">
        <ShaderBackground />
      </div>
      <CursorGlow />
      
      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="fixed left-0 top-0 bottom-0 z-50">
            <Sidebar />
          </div>
        </>
      )}
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Header */}
        <header className="relative z-30 border-b border-white/10 bg-black/80 backdrop-blur sticky top-0">
          <div className="max-w-[1600px] mx-auto px-8 py-4">
            <div className="flex items-center justify-between">
              {/* Logo with Menu */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all"
                  title="Toggle menu"
                >
                  {sidebarOpen ? (
                    <X className="w-5 h-5 text-white/70" />
                  ) : (
                    <Menu className="w-5 h-5 text-white/70" />
                  )}
                </button>
                <img src="/src/public/blackjack-logo.svg" alt="Blackjack" className="w-10 h-10" />
                <div>
                  <h1 className="text-xl font-bold">BLACKJACK</h1>
                  <p className="text-xs text-white/40">Command Center</p>
                </div>
              </div>

            {/* Actions */}
            <div className="flex items-center gap-3">
              {/* Refresh */}
              <button
                onClick={handleManualRefresh}
                disabled={refreshing}
                className="p-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all disabled:opacity-50"
                title="Refresh data"
              >
                <RefreshCw className={`w-4 h-4 text-white/60 ${refreshing ? 'animate-spin' : ''}`} />
              </button>

              {/* Quick Scan */}
              <button
                onClick={() => navigate('/scanner')}
                className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg transition-all border border-white/10"
              >
                <Search className="w-4 h-4" />
                <span className="text-sm font-medium">Quick Scan</span>
              </button>

              {/* Wallet */}
              {walletAddress && (
                <button
                  onClick={copyAddress}
                  className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-lg hover:bg-white/10 transition-all border border-white/10 group"
                >
                  <Wallet className="w-4 h-4 text-white/70" />
                  <div className="text-left">
                    <p className="text-white font-mono text-sm">
                      {formatAddress(walletAddress)}
                    </p>
                    {subscription && (
                      <p className="text-xs text-white/50">
                        {subscription.tier.toUpperCase()}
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

              {/* Disconnect */}
              <button
                onClick={handleDisconnect}
                className="p-2 bg-white/5 hover:bg-red-500/20 rounded-lg transition-all border border-white/10 hover:border-red-500/30"
                title="Disconnect wallet"
              >
                <LogOut className="w-4 h-4 text-white/60 hover:text-red-400" />
              </button>
            </div>
          </div>
          
          {/* Last updated */}
          {lastUpdated && (
            <p className="text-xs text-white/30 mt-2">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 w-full px-8 py-8">
        <BentoGrid className="lg:grid-rows-5 auto-rows-[18rem]">
          {/* Hero Stats - Row 1 */}
          <BentoCard
            name="Total Scanned"
            Icon={Users}
            description="All analyzed wallets"
            background={
              <div className="h-full flex items-center justify-center p-6">
                <div className="text-center">
                  <Users className="w-10 h-10 text-white/70 mx-auto mb-4" />
                  <h3 className="text-5xl font-bold text-white mb-2 [font-family:'Inter',sans-serif]">
                    {stats.totalScanned.toLocaleString()}
                  </h3>
                  <p className="text-white/70 text-sm font-medium [font-family:'Inter',sans-serif]">
                    Total Scanned
                  </p>
                  <p className="text-white/40 text-xs mt-1">All analyzed wallets</p>
                </div>
              </div>
            }
            href="/detected-bots"
            cta="View All"
            className="lg:col-start-1 lg:col-end-2 lg:row-start-1 lg:row-end-2"
          />

          <BentoCard
            name="Bots Detected"
            Icon={Activity}
            description={`${stats.goodBots} good + ${stats.badBots} bad`}
            background={
              <div className="h-full flex items-center justify-center p-6">
                <div className="text-center">
                  <Activity className="w-10 h-10 text-white/70 mx-auto mb-4" />
                  <h3 className="text-5xl font-bold text-white mb-2 [font-family:'Inter',sans-serif]">
                    {stats.botsDetected.toLocaleString()}
                  </h3>
                  <p className="text-white/70 text-sm font-medium [font-family:'Inter',sans-serif]">
                    Bots Detected
                  </p>
                  <p className="text-white/40 text-xs mt-1">
                    {stats.goodBots} good + {stats.badBots} bad
                  </p>
                </div>
              </div>
            }
            href="/detected-bots"
            cta="View Details"
            className="lg:col-start-2 lg:col-end-3 lg:row-start-1 lg:row-end-2"
          />

          <BentoCard
            name="Bad Bots"
            Icon={AlertTriangle}
            description="Manipulative & front-running"
            background={
              <div className="h-full flex items-center justify-center p-6">
                <div className="text-center">
                  <AlertTriangle className="w-10 h-10 text-red-400 mx-auto mb-4" />
                  <h3 className="text-5xl font-bold text-white mb-2 [font-family:'Inter',sans-serif]">
                    {stats.badBots.toLocaleString()}
                  </h3>
                  <p className="text-red-400 text-sm font-medium [font-family:'Inter',sans-serif]">
                    Bad Bots
                  </p>
                  <p className="text-white/40 text-xs mt-1">High-risk detections</p>
                </div>
              </div>
            }
            href="/detected-bots?filter=bad"
            cta="View Threats"
            className="lg:col-start-3 lg:col-end-4 lg:row-start-1 lg:row-end-2"
          />

          {/* Market Data - Spans 2 rows and 2 columns */}
          <BentoCard
            name="Live Market Data"
            Icon={TrendingUp}
            description="Real-time crypto prices from Pyth Network"
            background={
              <div className="absolute inset-0 p-6">
                <MarketData />
              </div>
            }
            href="/live-feed"
            cta="View Live Feed"
            className="lg:col-start-1 lg:col-end-3 lg:row-start-2 lg:row-end-4"
          />

          {/* Good Bots Info */}
          <BentoCard
            name="Good Bots"
            Icon={Shield}
            description="Market makers & arbitrage bots"
            background={
              <div className="h-full flex items-center justify-center p-6">
                <div className="text-center">
                  <Shield className="w-10 h-10 text-green-400 mx-auto mb-4" />
                  <h3 className="text-5xl font-bold text-white mb-2 [font-family:'Inter',sans-serif]">
                    {stats.goodBots.toLocaleString()}
                  </h3>
                  <p className="text-green-400 text-sm font-medium [font-family:'Inter',sans-serif]">
                    Good Bots
                  </p>
                  <p className="text-white/40 text-xs mt-1">Beneficial activity</p>
                </div>
              </div>
            }
            href="/detected-bots?filter=good"
            cta="View Details"
            className="lg:col-start-3 lg:col-end-4 lg:row-start-2 lg:row-end-3"
          />

          {/* Detection Analytics */}
          <BentoCard
            name="Detection Analytics"
            Icon={TrendingUp}
            description="Classification breakdown and trends"
            background={
              <div className="absolute inset-0">
                <DetectionAnalytics stats={stats} />
              </div>
            }
            href="/scanner"
            cta="Run Analysis"
            className="lg:col-start-3 lg:col-end-4 lg:row-start-3 lg:row-end-4"
          />

          {/* Activity Feed - Full width, double height */}
          <BentoCard
            name="Live Activity Feed"
            Icon={Activity}
            description="Real-time blockchain trades and detections"
            background={
              <div className="absolute inset-0">
                <MiniActivityFeed trades={recentTrades} />
              </div>
            }
            href="/live-feed"
            cta="View Full Feed"
            className="lg:col-start-1 lg:col-end-4 lg:row-start-4 lg:row-end-6"
          />
        </BentoGrid>
      </main>
      </div>
    </div>
  );
};

export default CommandCenter;
