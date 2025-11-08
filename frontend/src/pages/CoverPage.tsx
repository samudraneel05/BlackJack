import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ShaderAnimation } from '../components/ui/shader-animation';
import { ChevronDown } from 'lucide-react';
import { ButtonColorful } from '../components/ui/button-colorful';
import { FeaturesSectionWithHoverEffects } from '../components/ui/feature-section-with-hover-effects';
import { StatsCard } from '../components/ui/stats-card';
import { Activity, BarChart3, Zap } from 'lucide-react';
import { CursorGlow } from '../components/ui/cursor-glow';

export default function CoverPage() {
  const navigate = useNavigate();
  const { walletAddress } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    
    const handleScroll = () => {
      if (containerRef.current) {
        const scrollTop = containerRef.current.scrollTop;
        const scrollHeight = containerRef.current.scrollHeight - containerRef.current.clientHeight;
        const progress = Math.min(scrollTop / Math.max(scrollHeight * 0.3, 1), 1);
        setScrollProgress(progress);
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, []);

  const handleConnectDetect = () => {
    if (walletAddress) {
      navigate('/dashboard');
    } else {
      navigate('/connect-wallet');
    }
  };

  return (
    <div ref={containerRef} className="relative w-full h-screen overflow-y-auto overflow-x-hidden scroll-smooth">
      {/* Cursor Glow Effect */}
      <CursorGlow />
      
      {/* Shader Animation Background - Fixed, only visible when not scrolled */}
      <div 
        className="fixed inset-0 z-0 transition-opacity duration-700"
        style={{ opacity: 1 - scrollProgress }}
      >
        <ShaderAnimation />
      </div>

      {/* Solid Black Background - Fades in when scrolling */}
      <div 
        className="fixed inset-0 z-0 bg-black transition-opacity duration-700"
        style={{ opacity: scrollProgress }}
      />

      {/* Gradient Overlay */}
      <div className="fixed inset-0 z-1 bg-gradient-to-b from-black/50 via-transparent to-black/80" />

      {/* Navigation Bar - Appears on scroll */}
      <nav 
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-700 ease-out"
        style={{ 
          opacity: scrollProgress,
          transform: `translateY(${scrollProgress === 0 ? '-100%' : '0'})` 
        }}
      >
        <div className="backdrop-blur-xl bg-black/30 border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-2">
                <img src="/src/public/blackjack-logo.svg" alt="Blackjack" className="w-10 h-10" />
                <span className="text-xl font-bold text-white">BLACKJACK</span>
              </div>
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => containerRef.current?.scrollTo({ top: containerRef.current.scrollHeight, behavior: 'smooth' })}
                  className="px-4 py-2 text-sm text-white/60 hover:text-white/90 transition-colors"
                >
                  Features
                </button>
                <button 
                  onClick={handleConnectDetect}
                  className="px-6 py-2 bg-white text-black rounded-lg text-sm font-semibold hover:bg-white/90 transition-all hover:scale-105"
                >
                  Launch App
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section - Full viewport, centered */}
      <section className="relative z-10 h-screen flex items-center justify-center px-4">
        <div 
          className={`text-center transition-all duration-1500 ease-out ${
            mounted ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
          }`}
        >
          {/* Main Heading - Better Typography */}
          <h1 className="mb-6 tracking-tight leading-none">
            <span className="block text-[clamp(4rem,15vw,10rem)] font-black bg-clip-text text-transparent bg-gradient-to-b from-white to-white/40 [font-family:'Inter',sans-serif] [-webkit-text-stroke:1px_rgba(255,255,255,0.1)]">
              BLACKJACK
            </span>
          </h1>
          
          {/* Minimal Tagline with better spacing */}
          <p className="text-base md:text-lg text-white/40 font-light tracking-[0.3em] mb-12 uppercase [font-family:'Inter',sans-serif]">
            Bot Detection Platform
          </p>

          {/* Connect & Detect Button */}
          <div className="mb-20">
            <ButtonColorful
              label="Connect & Detect"
              onClick={handleConnectDetect}
            />
          </div>

          {/* Scroll Indicator */}
          <div 
            className="flex flex-col items-center gap-3 animate-bounce"
            style={{ animationDuration: '3s' }}
          >
            <span className="text-white/20 text-xs uppercase tracking-[0.2em] [font-family:'Inter',sans-serif]">
              Scroll
            </span>
            <ChevronDown className="w-5 h-5 text-white/20" strokeWidth={1.5} />
          </div>
        </div>
      </section>

      {/* Content Section - Smooth scroll reveal */}
      <section 
        className="relative z-10 min-h-screen py-32 bg-black"
        style={{
          opacity: scrollProgress,
          transform: `translateY(${(1 - scrollProgress) * 100}px)`,
          transition: 'opacity 0.8s ease-out, transform 0.8s ease-out'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Description with better typography */}
          <div 
            className="text-center mb-24"
            style={{
              opacity: scrollProgress > 0.3 ? 1 : 0,
              transform: `translateY(${scrollProgress > 0.3 ? 0 : 30}px)`,
              transition: 'all 0.8s ease-out'
            }}
          >
            <h2 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight [font-family:'Inter',sans-serif]">
              Detect. Analyze. Protect.
            </h2>
            <p className="text-base md:text-lg text-white/50 max-w-3xl mx-auto leading-relaxed [font-family:'Inter',sans-serif]">
              Leverage real-time blockchain analytics and Pyth Network price feeds to detect and classify trading bots with unprecedented accuracy.
            </p>
          </div>

          {/* Redesigned Stats Cards with Glowing Effect - Smaller Size */}
          <div 
            className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto mb-32"
            style={{
              opacity: scrollProgress > 0.4 ? 1 : 0,
              transform: `translateY(${scrollProgress > 0.4 ? 0 : 50}px)`,
              transition: 'all 1s ease-out'
            }}
          >
            <StatsCard
              value="10K+"
              label="Transactions Analyzed"
              description="Real-time monitoring of blockchain transactions"
              icon={<Activity className="w-6 h-6 text-white/70" strokeWidth={1.5} />}
            />
            <StatsCard
              value="95.8%"
              label="Detection Accuracy"
              description="Powered by advanced machine learning algorithms"
              icon={<BarChart3 className="w-6 h-6 text-white/60" strokeWidth={1.5} />}
            />
            <StatsCard
              value="24/7"
              label="Live Monitoring"
              description="Continuous surveillance with instant alerts"
              icon={<Zap className="w-6 h-6 text-white/50" strokeWidth={1.5} />}
            />
          </div>

          {/* Features Section */}
          <div 
            style={{
              opacity: scrollProgress > 0.5 ? 1 : 0,
              transform: `translateY(${scrollProgress > 0.5 ? 0 : 50}px)`,
              transition: 'all 1s ease-out'
            }}
          >
            <h2 className="text-3xl md:text-5xl font-bold text-white text-center mb-20 tracking-tight [font-family:'Inter',sans-serif]">
              Powerful Features
            </h2>
            <FeaturesSectionWithHoverEffects />
          </div>

          {/* CTA Section - Single Button at Bottom */}
          <div 
            className="text-center my-32"
            style={{
              opacity: scrollProgress > 0.7 ? 1 : 0,
              transform: `scale(${scrollProgress > 0.7 ? 1 : 0.9})`,
              transition: 'all 1s ease-out'
            }}
          >
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 tracking-tight [font-family:'Inter',sans-serif]">
              Ready to Get Started?
            </h2>
            <p className="text-white/50 mb-10 max-w-2xl mx-auto text-base md:text-lg [font-family:'Inter',sans-serif]">
              Connect your wallet and start detecting bots in real-time
            </p>
            <ButtonColorful 
              label="Connect & Detect"
              onClick={handleConnectDetect}
            />
          </div>

          {/* Footer */}
          <div className="border-t border-white/10 pt-12 mt-20">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-2">
                <img src="/src/public/blackjack-logo.svg" alt="Blackjack" className="w-8 h-8" />
                <span className="text-white/30 text-sm [font-family:'Inter',sans-serif]">© 2024 BlackJack. All rights reserved.</span>
              </div>
              <div className="flex items-center gap-4 flex-wrap justify-center">
                <span className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs text-white/40 hover:border-white/30 transition-colors [font-family:'Inter',sans-serif]">
                  Sepolia Testnet
                </span>
                <span className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs text-white/40 hover:border-white/30 transition-colors [font-family:'Inter',sans-serif]">
                  Pyth Network
                </span>
                <span className="px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-xs text-white/40 hover:border-white/30 transition-colors [font-family:'Inter',sans-serif]">
                  Web3 Enabled
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
