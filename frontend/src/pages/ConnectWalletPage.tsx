import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet, Loader2, CheckCircle, Shield, TrendingUp, Activity } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function ConnectWalletPage() {
  const navigate = useNavigate();
  const { walletAddress, connectWallet, isLoading } = useAuth();
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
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

  const features = [
    {
      icon: <Activity className="w-6 h-6 text-cyan-400" />,
      title: "Real-time Analytics",
      description: "Access live market data and bot detection analytics"
    },
    {
      icon: <Shield className="w-6 h-6 text-cyan-400" />,
      title: "Secure Connection",
      description: "Your wallet data is secure and never stored"
    },
    {
      icon: <TrendingUp className="w-6 h-6 text-cyan-400" />,
      title: "Advanced Insights",
      description: "Get detailed bot activity and trading patterns"
    }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-cyan-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Checking connection...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex items-center justify-center px-4 py-12">
      <div className={`max-w-2xl w-full transition-all duration-1000 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="bg-cyan-500/10 p-6 rounded-2xl border border-cyan-500/20">
              <Wallet className="w-16 h-16 text-cyan-400" />
            </div>
          </div>
          <h1 className="text-5xl font-bold text-white mb-4">
            Connect Your Wallet
          </h1>
          <p className="text-xl text-slate-400 max-w-xl mx-auto">
            Connect your MetaMask wallet to access the BlackJack dashboard and start analyzing bot activity on the blockchain
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-2xl p-8 mb-8">
          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-red-500/10 border border-red-500/50 rounded-lg p-4">
              <p className="text-red-400 text-center">{error}</p>
            </div>
          )}

          {/* Success State */}
          {walletAddress && (
            <div className="mb-6 bg-green-500/10 border border-green-500/50 rounded-lg p-4 flex items-center justify-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <p className="text-green-400">Wallet connected! Redirecting to dashboard...</p>
            </div>
          )}

          {/* Connect Button */}
          {!walletAddress && (
            <button
              onClick={handleConnect}
              disabled={isConnecting}
              className="w-full py-5 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 text-lg shadow-lg shadow-cyan-500/20"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  Connecting...
                </>
              ) : (
                <>
                  <Wallet className="w-6 h-6" />
                  Connect MetaMask Wallet
                </>
              )}
            </button>
          )}

          <div className="mt-6 pt-6 border-t border-slate-800">
            <p className="text-sm text-slate-500 text-center">
              By connecting your wallet, you agree to our Terms of Service and Privacy Policy
            </p>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-slate-900/50 backdrop-blur border border-slate-800 rounded-xl p-6 text-center hover:border-cyan-500/50 transition-all"
            >
              <div className="flex justify-center mb-3">
                <div className="bg-cyan-500/10 p-3 rounded-lg">
                  {feature.icon}
                </div>
              </div>
              <h3 className="text-white font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-slate-400">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Info Section */}
        <div className="bg-slate-900/30 backdrop-blur border border-slate-800/50 rounded-xl p-6">
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
            <Shield className="w-5 h-5 text-cyan-400" />
            Why Connect Your Wallet?
          </h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-1">•</span>
              <span>No personal information required - only your wallet address</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-1">•</span>
              <span>Secure connection through MetaMask - we never access your private keys</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-1">•</span>
              <span>Instant access to all dashboard features</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400 mt-1">•</span>
              <span>Free to connect - no payment required</span>
            </li>
          </ul>
        </div>

        {/* Back Link */}
        <div className="text-center mt-8">
          <button
            onClick={() => navigate('/')}
            className="text-slate-400 hover:text-cyan-400 transition-colors text-sm"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
