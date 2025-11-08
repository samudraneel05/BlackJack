import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle, TrendingUp, Users, DollarSign, Activity } from 'lucide-react';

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
      case 'CRITICAL': return 'text-red-600 bg-red-100';
      case 'HIGH': return 'text-orange-600 bg-orange-100';
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-100';
      case 'LOW': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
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
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <Shield className="w-8 h-8 text-purple-600" />
                MEV Detection & Defense
              </h1>
              <p className="text-gray-600 mt-2">Real-time MEV attack monitoring and automated protection</p>
            </div>
            <button
              onClick={toggleDefenseSystem}
              className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                defenseEnabled
                  ? 'bg-green-500 hover:bg-green-600 text-white'
                  : 'bg-red-500 hover:bg-red-600 text-white'
              }`}
            >
              Defense: {defenseEnabled ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Attacks */}
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Total MEV Attacks</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.totalAttacks || 0}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {stats?.criticalAttacks || 0} critical
                </p>
              </div>
              <AlertTriangle className="w-12 h-12 text-red-500 opacity-20" />
            </div>
          </div>

          {/* Extracted Value */}
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Total Extracted</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  {formatCurrency(stats?.totalExtractedUsd || 0)}
                </p>
                <p className="text-sm text-gray-600 mt-1">by MEV bots</p>
              </div>
              <DollarSign className="w-12 h-12 text-purple-500 opacity-20" />
            </div>
          </div>

          {/* MEV Bots */}
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-orange-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Detected MEV Bots</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.totalMevBots || 0}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {stats?.blockedBots || 0} blocked
                </p>
              </div>
              <Activity className="w-12 h-12 text-orange-500 opacity-20" />
            </div>
          </div>

          {/* Victims */}
          <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Victims Protected</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.totalVictims || 0}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {stats?.highRiskVictims || 0} high risk
                </p>
              </div>
              <Users className="w-12 h-12 text-blue-500 opacity-20" />
            </div>
          </div>
        </div>

        {/* Attack Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Attack Types</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-gray-700">Sandwich Attacks</span>
                </div>
                <span className="text-xl font-bold text-gray-900">
                  {stats?.totalSandwichAttacks || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                  <span className="text-gray-700">Frontrun Attacks</span>
                </div>
                <span className="text-xl font-bold text-gray-900">
                  {stats?.totalFrontrunAttacks || 0}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Victim Losses</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-700">Total Losses</span>
                <span className="text-2xl font-bold text-red-600">
                  {formatCurrency(stats?.totalVictimLossesUsd || 0)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-700">Avg Loss per Victim</span>
                <span className="text-xl font-bold text-gray-900">
                  {formatCurrency((stats?.totalVictimLossesUsd || 0) / (stats?.totalVictims || 1))}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Attacks Table */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Recent MEV Attacks (Last 24h)</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Attacker</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Victim</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Extracted</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Severity</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recentAttacks.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                      No MEV attacks detected in the last 24 hours
                    </td>
                  </tr>
                ) : (
                  recentAttacks.slice(0, 10).map((attack, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                          {attack.attackType}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <code className="text-sm text-gray-900">{formatAddress(attack.attackerAddress)}</code>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <code className="text-sm text-gray-900">{formatAddress(attack.victimAddress)}</code>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        {formatCurrency(attack.extractedValueUsd)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getSeverityColor(attack.severity)}`}>
                          {attack.severity}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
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
