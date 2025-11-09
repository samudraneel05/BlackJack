import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet, Loader2, CheckCircle, Shield, TrendingUp, Activity, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { GlowingEffect } from '../components/ui/glowing-effect';
import { StatsCard } from '../components/ui/stats-card';
import { CursorGlow } from '../components/ui/cursor-glow';
import { AuroraBackground } from '../components/ui/aurora-background';
import { motion } from 'framer-motion';

export default function ConnectWalletPage() {
  const navigate = useNavigate();
  const { walletAddress, connectWallet, isLoading } = useAuth();
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // If already connected, redirect to dashboard
    if (walletAddress) {
      navigate('/dashboard', { replace: true });
    }
  }, [walletAddress, navigate]);

  const handleConnect = async () => {
    setError(null);
    setIsConnecting(true);
    
    try {
      await connectWallet();
      // Navigation will happen automatically via useEffect
    } catch (err: any) {
      setError(err.message || 'Failed to connect wallet. Please try again.');
      setIsConnecting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center [font-family:'Inter',sans-serif]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-white/70 animate-spin mx-auto mb-4" />
          <p className="text-white/40 text-sm">Checking connection...</p>
        </div>
      </div>
    );
  }

  return (
    <AuroraBackground>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          delay: 0.2,
          duration: 0.8,
          ease: "easeInOut",
        }}
        className="relative z-10 w-full max-w-2xl px-4 mt-24 [font-family:'Inter',sans-serif]"
      >
        <CursorGlow />
        
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 tracking-tight">
            Connect Wallet
          </h1>
          <p className="text-base text-white/50 max-w-xl mx-auto leading-relaxed">
            Connect your MetaMask wallet to access the BlackJack dashboard and start analyzing bot activity
          </p>
        </div>

        {/* Main Card with Glowing Effect */}
        <div className="relative mb-8 rounded-2xl isolate">
          <GlowingEffect
            spread={40}
            glow={true}
            disabled={false}
            proximity={100}
            inactiveZone={0.01}
            borderWidth={2}
          />
          <div className="relative bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-8">
            {/* Error Message */}
            {error && (
              <div className="mb-6 bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                <p className="text-red-400 text-center text-sm">{error}</p>
              </div>
            )}

            {/* Success State */}
            {walletAddress && (
              <div className="mb-6 bg-green-500/10 border border-green-500/30 rounded-lg p-4 flex items-center justify-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <p className="text-green-400 text-sm">Wallet connected! Redirecting...</p>
              </div>
            )}
            {/* Connect Button */}
            {!walletAddress && (
              <button
                onClick={handleConnect}
                disabled={isConnecting}
                className="w-full py-4 bg-white hover:bg-white/90 text-black font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 text-base hover:scale-[1.02]"
              >
                {isConnecting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <Wallet className="w-5 h-5" />
                    Connect MetaMask
                  </>
                )}
              </button>
            )}

            <div className="mt-6 pt-6 border-t border-white/10">
              <p className="text-xs text-white/30 text-center">
                By connecting, you agree to our Terms of Service
              </p>
            </div>
          </div>
        </div>

        {/* Features Grid - Using Same StatsCard as Landing Page */}
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          <StatsCard
            value=""
            label="Real-time Analytics"
            description="Access live market data and bot detection analytics"
            icon={<Activity className="w-5 h-5 text-white/70" strokeWidth={1.5} />}
          />
          <StatsCard
            value=""
            label="Secure Connection"
            description="Your wallet data is secure and never stored"
            icon={<Shield className="w-5 h-5 text-white/60" strokeWidth={1.5} />}
          />
          <StatsCard
            value=""
            label="Advanced Insights"
            description="Get detailed bot activity and trading patterns"
            icon={<TrendingUp className="w-5 h-5 text-white/50" strokeWidth={1.5} />}
          />
        </div>

        {/* Info Section */}
        <div className="relative mb-8 rounded-xl isolate">
          <GlowingEffect
            spread={35}
            glow={true}
            disabled={false}
            proximity={90}
            inactiveZone={0.01}
            borderWidth={1.5}
          />
          <div className="relative bg-black/40 backdrop-blur-xl border border-white/10 rounded-xl p-6">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2 text-sm">
              <Shield className="w-4 h-4 text-white/70" />
              Why Connect Your Wallet?
            </h3>
            <ul className="space-y-2.5 text-xs text-white/50">
              <li className="flex items-start gap-2">
                <span className="text-white/70 mt-0.5">•</span>
                <span>No personal information required - only your wallet address</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-white/70 mt-0.5">•</span>
                <span>Secure connection through MetaMask - we never access your private keys</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-white/70 mt-0.5">•</span>
                <span>Instant access to all dashboard features</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-white/70 mt-0.5">•</span>
                <span>Free to connect - no payment required</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Back Link */}
        <div className="text-center">
          <button
            onClick={() => navigate('/')}
            className="text-white/40 hover:text-white transition-colors text-sm inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
        </div>
      </motion.div>
    </AuroraBackground>
  );
}
