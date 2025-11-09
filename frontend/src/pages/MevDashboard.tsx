import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle, Users, DollarSign, Activity } from 'lucide-react';
import { CursorGlow } from '../components/ui/cursor-glow';
import { GlowingEffect } from '../components/ui/glowing-effect';

interface MevStats {
  totalAttacks: number;
  totalSandwichAttacks: number;
  totalFrontrunAttacks: number;
  totalExtractedUsd: number;
  totalMevBots: number;
  blockedBots: number;
  totalVictims: number;
  highRiskVictims: number;
  totalVictimLossesUsd: number;
  criticalAttacks: number;
}

interface MevAttack {
  id: number;
  attackType: string;
  attackerAddress: string;
  victimAddress: string;
  extractedValueUsd: number;
  severity: string;
  detectedAt: string;
}

const MevDashboard: React.FC = () => {
  const [stats, setStats] = useState<MevStats | null>(null);
  const [recentAttacks, setRecentAttacks] = useState<MevAttack[]>([]);
  const [loading, setLoading] = useState(true);
  const [defenseEnabled, setDefenseEnabled] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    fetchMevData();
    const interval = setInterval(fetchMevData, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchMevData = async () => {
    try {
      // Fetch MEV statistics
      const statsResponse = await fetch(`${API_URL}/api/mev/stats`);
      const statsData = await statsResponse.json();
      setStats(statsData);

      // Fetch recent attacks
      const attacksResponse = await fetch(`${API_URL}/api/mev/attacks/recent?hours=24`);
      const attacksData = await attacksResponse.json();
      setRecentAttacks(attacksData.attacks || []);

      setLoading(false);
    } catch (error) {
      console.error('Error fetching MEV data:', error);
      setLoading(false);
    }
  };

  const toggleDefenseSystem = async () => {
    try {
      const response = await fetch(`${API_URL}/api/mev/defense/toggle`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: !defenseEnabled })
      });
      
      if (response.ok) {
        setDefenseEnabled(!defenseEnabled);
      }
    } catch (error) {
      console.error('Error toggling defense system:', error);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'text-red-400 bg-red-500/20';
      case 'HIGH': return 'text-orange-400 bg-orange-500/20';
      case 'MEDIUM': return 'text-yellow-400 bg-yellow-500/20';
      case 'LOW': return 'text-green-400 bg-green-500/20';
      default: return 'text-white/60 bg-white/10';
    }
  };

  const formatAddress = (address: string) => {
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value || 0);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white p-8 space-y-8 [font-family:'Inter',sans-serif]">
      <CursorGlow />
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Shield className="w-8 h-8 text-cyan-400" />
            MEV Detection & Defense
          </h1>
          <p className="text-white/50">Real-time MEV attack monitoring and automated protection</p>
        </div>
        <button
          onClick={toggleDefenseSystem}
          className={`px-6 py-3 rounded-lg font-semibold transition-all ${
            defenseEnabled
              ? 'bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30'
              : 'bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30'
          }`}
        >
          Defense: {defenseEnabled ? 'ENABLED' : 'DISABLED'}
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Attacks */}
        <div className="relative rounded-xl isolate">
          <GlowingEffect spread={40} glow={true} disabled={false} proximity={100} inactiveZone={0.01} borderWidth={2} />
          <div className="relative bg-white/5 backdrop-blur border border-white/10 rounded-xl p-6 hover:border-red-500/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-red-500/10">
                <AlertTriangle className="w-6 h-6 text-red-400" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-white mb-1">{stats?.totalAttacks || 0}</h3>
            <p className="text-white/50 text-sm">Total MEV Attacks</p>
            <p className="text-xs text-white/30 mt-1">{stats?.criticalAttacks || 0} critical</p>
          </div>
        </div>

        {/* Extracted Value */}
        <div className="relative rounded-xl isolate">
          <GlowingEffect spread={40} glow={true} disabled={false} proximity={100} inactiveZone={0.01} borderWidth={2} />
          <div className="relative bg-white/5 backdrop-blur border border-white/10 rounded-xl p-6 hover:border-purple-500/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-purple-500/10">
                <DollarSign className="w-6 h-6 text-purple-400" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-white mb-1">{formatCurrency(stats?.totalExtractedUsd || 0)}</h3>
            <p className="text-white/50 text-sm">Total Extracted</p>
            <p className="text-xs text-white/30 mt-1">by MEV bots</p>
          </div>
        </div>

        {/* MEV Bots */}
        <div className="relative rounded-xl isolate">
          <GlowingEffect spread={40} glow={true} disabled={false} proximity={100} inactiveZone={0.01} borderWidth={2} />
          <div className="relative bg-white/5 backdrop-blur border border-white/10 rounded-xl p-6 hover:border-orange-500/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-orange-500/10">
                <Activity className="w-6 h-6 text-orange-400" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-white mb-1">{stats?.totalMevBots || 0}</h3>
            <p className="text-white/50 text-sm">Detected MEV Bots</p>
            <p className="text-xs text-white/30 mt-1">{stats?.blockedBots || 0} blocked</p>
          </div>
        </div>

        {/* Victims */}
        <div className="relative rounded-xl isolate">
          <GlowingEffect spread={40} glow={true} disabled={false} proximity={100} inactiveZone={0.01} borderWidth={2} />
          <div className="relative bg-white/5 backdrop-blur border border-white/10 rounded-xl p-6 hover:border-blue-500/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 rounded-lg bg-blue-500/10">
                <Users className="w-6 h-6 text-blue-400" />
              </div>
            </div>
            <h3 className="text-3xl font-bold text-white mb-1">{stats?.totalVictims || 0}</h3>
            <p className="text-white/50 text-sm">Victims Protected</p>
            <p className="text-xs text-white/30 mt-1">{stats?.highRiskVictims || 0} high risk</p>
          </div>
        </div>
      </div>

      {/* Attack Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="relative rounded-xl isolate">
          <GlowingEffect spread={40} glow={true} disabled={false} proximity={100} inactiveZone={0.01} borderWidth={2} />
          <div className="relative bg-white/5 backdrop-blur border border-white/10 rounded-xl p-6">
            <h3 className="text-xl font-bold text-white mb-6">Attack Types</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-white/60">Sandwich Attacks</span>
                </div>
                <span className="text-xl font-bold text-white">
                  {stats?.totalSandwichAttacks || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                  <span className="text-white/60">Frontrun Attacks</span>
                </div>
                <span className="text-xl font-bold text-white">
                  {stats?.totalFrontrunAttacks || 0}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="relative rounded-xl isolate">
          <GlowingEffect spread={40} glow={true} disabled={false} proximity={100} inactiveZone={0.01} borderWidth={2} />
          <div className="relative bg-white/5 backdrop-blur border border-white/10 rounded-xl p-6">
            <h3 className="text-xl font-bold text-white mb-6">Victim Losses</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-white/60">Total Losses</span>
                <span className="text-2xl font-bold text-red-400">
                  {formatCurrency(stats?.totalVictimLossesUsd || 0)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/60">Avg Loss per Victim</span>
                <span className="text-xl font-bold text-white">
                  {formatCurrency((stats?.totalVictimLossesUsd || 0) / (stats?.totalVictims || 1))}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Attacks Table */}
      <div className="relative rounded-xl isolate">
        <GlowingEffect spread={40} glow={true} disabled={false} proximity={100} inactiveZone={0.01} borderWidth={2} />
        <div className="relative bg-white/5 backdrop-blur border border-white/10 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/10">
            <h3 className="text-xl font-bold text-white">Recent MEV Attacks (Last 24h)</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider">Attacker</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider">Victim</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider">Extracted</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider">Severity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white/50 uppercase tracking-wider">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {recentAttacks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-white/50">
                      No MEV attacks detected in the last 24 hours
                    </td>
                  </tr>
                ) : (
                  recentAttacks.slice(0, 10).map((attack, index) => (
                    <tr key={index} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
                          {attack.attackType}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <code className="text-sm text-white/80 font-mono">{formatAddress(attack.attackerAddress)}</code>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <code className="text-sm text-white/80 font-mono">{formatAddress(attack.victimAddress)}</code>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-white">
                        {formatCurrency(attack.extractedValueUsd)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getSeverityColor(attack.severity)}`}>
                          {attack.severity}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white/50">
                        {new Date(attack.detectedAt).toLocaleTimeString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MevDashboard;
