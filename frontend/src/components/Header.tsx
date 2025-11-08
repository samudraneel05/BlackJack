import { FC } from 'react';
import { Link } from 'react-router-dom';
import { Shield } from 'lucide-react';

const Header: FC = () => {
  return (
    <header className="bg-black/40 backdrop-blur-md border-b border-white/10 py-4 px-8 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Shield className="w-6 h-6 text-cyan-400" strokeWidth={1.5} />
        <Link to="/" className="text-xl font-bold text-white">BlackJack</Link>
      </div>
      <nav className="flex items-center gap-6">
        <Link to="/dashboard" className="text-white/70 hover:text-white font-medium transition-colors">Dashboard</Link>
        <Link to="/profile" className="text-white/70 hover:text-white font-medium transition-colors">Profile</Link>
        <Link to="/settings" className="text-white/70 hover:text-white font-medium transition-colors">Settings</Link>
        <Link to="/connect-wallet" className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg text-sm font-semibold text-white hover:from-cyan-400 hover:to-blue-400 transition-all">
          Connect Wallet
        </Link>
      </nav>
    </header>
  );
};

export default Header;
