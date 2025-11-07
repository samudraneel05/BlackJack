import { useState } from 'react';
import { X, Wallet, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface WalletConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function WalletConnectModal({ isOpen, onClose, onSuccess }: WalletConnectModalProps) {
  const { connectWallet, walletAddress } = useAuth();
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleConnect = async () => {
    setError(null);
    setIsConnecting(true);
    
    try {
      await connectWallet();
      setSuccess(true);
      
      // Wait a moment to show success state
      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'Failed to connect wallet. Please try again.');
      setIsConnecting(false);
    }
  };

  const handleClose = () => {
    if (!isConnecting) {
      setError(null);
      setSuccess(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="relative bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 rounded-2xl shadow-2xl max-w-md w-full p-8 animate-in fade-in zoom-in duration-300">
        {/* Close Button */}
        {!isConnecting && !success && (
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        )}

        {/* Content */}
        <div className="text-center">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <div className={`p-6 rounded-2xl transition-all duration-300 ${
              success 
                ? 'bg-green-500/10' 
                : error 
                ? 'bg-red-500/10' 
                : 'bg-cyan-500/10'
            }`}>
              {isConnecting ? (
                <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
              ) : success ? (
                <CheckCircle className="w-12 h-12 text-green-400" />
              ) : error ? (
                <AlertCircle className="w-12 h-12 text-red-400" />
              ) : (
                <Wallet className="w-12 h-12 text-cyan-400" />
              )}
            </div>
          </div>

          {/* Title */}
          <h2 className="text-3xl font-bold text-white mb-3">
            {success 
              ? 'Connected Successfully!' 
              : isConnecting 
              ? 'Connecting...' 
              : 'Connect Your Wallet'}
          </h2>

          {/* Description */}
          <p className="text-slate-400 mb-8">
            {success 
              ? 'Your wallet has been connected. Redirecting to dashboard...'
              : isConnecting 
              ? 'Please confirm the connection in MetaMask'
              : 'Connect your MetaMask wallet to access the BlackJack dashboard and start analyzing bot activity'}
          </p>

          {/* Error Message */}
          {error && (
            <div className="mb-6 bg-red-500/10 border border-red-500/50 rounded-lg p-4">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Connected Wallet Display */}
          {walletAddress && success && (
            <div className="mb-6 bg-slate-800/50 border border-slate-700 rounded-lg p-4">
              <p className="text-xs text-slate-400 mb-1">Connected Wallet</p>
              <p className="text-white font-mono text-sm break-all">
                {walletAddress}
              </p>
            </div>
          )}

          {/* Connect Button */}
          {!success && !isConnecting && (
            <button
              onClick={handleConnect}
              disabled={isConnecting}
              className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg shadow-cyan-500/20"
            >
              <Wallet className="w-5 h-5" />
              Connect MetaMask
            </button>
          )}

          {/* Info */}
          {!success && !isConnecting && (
            <div className="mt-6 pt-6 border-t border-slate-700">
              <p className="text-xs text-slate-500">
                Make sure you have MetaMask installed and are on the Ethereum network
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
