import { FC } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Activity, Shield, Search, Settings, LogOut } from 'lucide-react';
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
        ? 'bg-cyan-500/10 text-cyan-400 border-l-4 border-cyan-400'
        : 'text-slate-400 hover:text-cyan-400 hover:bg-slate-800/50'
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
    navigate('/payment');
  };

  const navItems = [
    { to: '/dashboard', icon: <LayoutDashboard className="w-5 h-5" />, label: 'Dashboard' },
    { to: '/detected-bots', icon: <Shield className="w-5 h-5" />, label: 'Detected Bots' },
    { to: '/live-feed', icon: <Activity className="w-5 h-5" />, label: 'Live Feed' },
    { to: '/scanner', icon: <Search className="w-5 h-5" />, label: 'Scanner' },
    { to: '/settings', icon: <Settings className="w-5 h-5" />, label: 'Settings' },
  ];

  return (
    <aside className="w-64 bg-slate-900/50 backdrop-blur border-r border-slate-800 min-h-screen flex flex-col">
      {/* Logo Section */}
      <div className="p-6 border-b border-slate-800">
        <Link to="/dashboard" className="flex items-center gap-3">
          <div className="bg-cyan-500/10 p-2 rounded-lg">
            <Shield className="w-6 h-6 text-cyan-400" />
          </div>
          <h1 className="text-xl font-bold text-white">BlackJack</h1>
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
      <div className="p-4 border-t border-slate-800">
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
