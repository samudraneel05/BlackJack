import { FC } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Activity, Shield, Search, Settings, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface NavItemProps {
  to: string;
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
}

const NavItem: FC<NavItemProps> = ({ to, icon, label, isActive }) => (
  <Link
    to={to}
    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
      isActive
        ? 'bg-white/5 text-white border-l-2 border-white/40'
        : 'text-white/40 hover:text-white/70 hover:bg-white/5'
    }`}
  >
    {icon}
    <span className="font-medium">{label}</span>
  </Link>
);

const Sidebar: FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { disconnectWallet } = useAuth();

  const handleSignOut = () => {
    disconnectWallet();
    navigate('/');
  };

  const navItems = [
    { to: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard' },
    { to: '/detected-bots', icon: <Shield className="w-5 h-5" />, label: 'Detected Bots' },
    { to: '/mev-dashboard', icon: <ShieldAlert className="w-5 h-5" />, label: 'MEV Protection' },
    { to: '/live-feed', icon: <Activity className="w-5 h-5" />, label: 'Live Feed' },
    { to: '/scanner', icon: <Search className="w-5 h-5" />, label: 'Scanner' },
    { to: '/settings', icon: <Settings className="w-5 h-5" />, label: 'Settings' },
  ];

  return (
    <aside className="w-64 bg-black/80 backdrop-blur border-r border-white/10 min-h-screen flex flex-col [font-family:'Inter',sans-serif]">
      {/* Logo Section */}
      <div className="p-4 border-b border-white/10">
        <Link to="/dashboard" className="flex items-center justify-center gap-1.5">
          <img src="/src/public/blackjack-logo.svg" alt="Blackjack" className="w-8 h-8" />
          <h1 className="text-xl font-bold text-white">BLACKJACK</h1>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => (
          <NavItem
            key={item.to}
            {...item}
            isActive={location.pathname === item.to}
          />
        ))}
      </nav>

      {/* Sign Out */}
      <div className="p-4 border-t border-white/10">
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-white/50 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
