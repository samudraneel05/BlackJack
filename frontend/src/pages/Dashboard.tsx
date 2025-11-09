import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, LogOut, Wallet, Copy, Check } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import MarketData from '../components/MarketData';
import BotTable from '../components/BotTable';
import UserAnalytics from '../components/UserAnalytics';
import BotDetectionScan from '../components/BotDetectionScan';
import ScanAnalysis from '../components/ScanAnalysis';
import { CursorGlow } from '../components/ui/cursor-glow';
import { GlowingEffect } from '../components/ui/glowing-effect';

export default function Dashboard() {
  const navigate = useNavigate();
  const { walletAddress, subscription, disconnectWallet } = useAuth();
  const [copied, setCopied] = useState(false);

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

  return (
    <div className="min-h-screen bg-black text-white [font-family:'Inter',sans-serif]">
      <CursorGlow />
      
      {/* Header */}
      <header className="border-b border-white/10 bg-black/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-[1400px] mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-white/5">
                <Activity className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <h1 className="text-xl font-bold">BLACKJACK</h1>
                <p className="text-xs text-white/40">Dashboard</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {walletAddress && (
                <button
                  onClick={copyAddress}
                  className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-lg hover:bg-white/10 transition-all border border-white/10 group"
                  title="Click to copy full address"
                >
                  <Wallet className="w-4 h-4 text-cyan-400" />
                  <div>
                    <p className="text-white font-mono text-sm">
                      {formatAddress(walletAddress)}
                    </p>
                    {subscription && (
                      <p className="text-xs text-cyan-400">
                        {subscription.tier.toUpperCase()} • Active
                      </p>
                    )}
                  </div>
                  {copied ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-white/40 group-hover:text-cyan-400 transition-colors" />
                  )}
                </button>
              )}
              <button
                onClick={handleDisconnect}
                className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg transition-all border border-white/10 flex items-center gap-2 text-sm"
              >
                <LogOut className="w-4 h-4" />
                Disconnect
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 py-8 space-y-8">
        {/* Market Data Section */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Live Market Data</h2>
          <div className="relative rounded-lg isolate">
            <GlowingEffect spread={40} glow={true} disabled={false} proximity={100} inactiveZone={0.01} borderWidth={2} />
            <div className="relative bg-white/5 rounded-lg border border-white/10 p-6">
              <MarketData />
            </div>
          </div>
        </section>

        {/* Bot Detection Overview */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Bot Detection Overview</h2>
          <div className="relative rounded-lg isolate">
            <GlowingEffect spread={40} glow={true} disabled={false} proximity={100} inactiveZone={0.01} borderWidth={2} />
            <div className="relative bg-white/5 rounded-lg border border-white/10 p-6">
              <ScanAnalysis />
            </div>
          </div>
        </section>

        {/* User Analysis */}
        <section>
          <h2 className="text-2xl font-bold mb-6">User Analysis</h2>
          <div className="relative rounded-lg isolate">
            <GlowingEffect spread={40} glow={true} disabled={false} proximity={100} inactiveZone={0.01} borderWidth={2} />
            <div className="relative bg-white/5 rounded-lg border border-white/10 p-6">
              <UserAnalytics />
            </div>
          </div>
        </section>

        {/* Bot Detection Scan */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Bot Detection Scan</h2>
          <div className="relative rounded-lg isolate">
            <GlowingEffect spread={40} glow={true} disabled={false} proximity={100} inactiveZone={0.01} borderWidth={2} />
            <div className="relative bg-white/5 rounded-lg border border-white/10 p-6">
              <BotDetectionScan />
            </div>
          </div>
        </section>

        {/* Detected Bots */}
        <section className="space-y-6">
          <h2 className="text-2xl font-bold mb-6">Detected Bots</h2>
          <div className="relative rounded-lg isolate">
            <GlowingEffect spread={40} glow={true} disabled={false} proximity={100} inactiveZone={0.01} borderWidth={2} />
            <div className="relative bg-white/5 rounded-lg border border-white/10 p-6">
              <BotTable type="good" />
            </div>
          </div>
          <div className="relative rounded-lg isolate">
            <GlowingEffect spread={40} glow={true} disabled={false} proximity={100} inactiveZone={0.01} borderWidth={2} />
            <div className="relative bg-white/5 rounded-lg border border-white/10 p-6">
              <BotTable type="bad" />
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-black/80 backdrop-blur mt-12">
        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <p className="text-center text-white/30 text-sm">
            BlackJack © 2025 • Powered by Ethereum & Pyth Network
          </p>
        </div>
      </footer>
    </div>
  );
}
