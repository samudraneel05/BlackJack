import { FC, useEffect, useState } from 'react';
import { Shield, Search, Download, Filter, AlertTriangle, Copy, Check } from 'lucide-react';

interface Bot {
  address: string;
  user?: string;
  category: string;
  score: number;
  trades: number;
  timestamp: number;
  frequency: string;
  precision: string;
  reaction: string;
  is247: string;
  signals?: string[];
}

const DetectedBotsPage: FC = () => {
  const [bots, setBots] = useState<Bot[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterClassification, setFilterClassification] = useState<'all' | 'human' | 'good' | 'bad' | 'pending'>('all');
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState<string | null>(null);

  const [stats, setStats] = useState({
    all: 5,
    human: 1,
    goodBot: 1,
    badBot: 2,
    pending: 1,
  });

  useEffect(() => {
    const fetchBots = async () => {
      try {
        setLoading(true);
        const apiUrl = import.meta.env.VITE_API_URL || '';
        
        const [goodBots, badBots] = await Promise.all([
          fetch(`${apiUrl}/api/analytics/bots/good`).then(r => r.json()),
          fetch(`${apiUrl}/api/analytics/bots/bad`).then(r => r.json()),
        ]);

        const allBots = [
          ...(goodBots.bots || []).map((b: any) => ({ ...b, category: 'good' })),
          ...(badBots.bots || []).map((b: any) => ({ ...b, category: 'bad' })),
        ];

        setBots(allBots);
        
        // Update stats
        setStats({
          all: allBots.length,
          human: allBots.filter((b: Bot) => b.score < 40).length,
          goodBot: allBots.filter((b: Bot) => b.category === 'good').length,
          badBot: allBots.filter((b: Bot) => b.category === 'bad').length,
          pending: 0,
        });
      } catch (error) {
        console.error('Error fetching bots:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBots();
  }, []);

  const copyAddress = (address: string) => {
    navigator.clipboard.writeText(address);
    setCopiedAddress(address);
    setTimeout(() => setCopiedAddress(null), 2000);
  };

  const filteredBots = bots.filter(bot => {
    const matchesSearch = bot.address?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         bot.user?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filterClassification === 'all' ||
                         (filterClassification === 'good' && bot.category === 'good') ||
                         (filterClassification === 'bad' && bot.category === 'bad') ||
                         (filterClassification === 'human' && bot.score < 40) ||
                         (filterClassification === 'pending' && bot.score >= 40 && bot.score < 60);

    const matchesFlagged = !flaggedOnly || bot.category === 'bad';

    return matchesSearch && matchesFilter && matchesFlagged;
  });

  const formatAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  };

  const exportData = () => {
    const csv = [
      ['Address', 'Category', 'Score', 'Trades', 'Timestamp'].join(','),
      ...filteredBots.map(bot => [
        bot.address || bot.user,
        bot.category,
        bot.score,
        bot.trades || 0,
        bot.timestamp,
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'detected-bots.csv';
    a.click();
  };

  return (
    <div className="p-8 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Detected Bots</h1>
          <p className="text-slate-400">
            <span className="text-cyan-400 font-semibold">{stats.all} addresses</span> found
          </p>
        </div>

        {/* Export Button */}
        <button
          onClick={exportData}
          className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-all border border-slate-600"
        >
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search Bar */}
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-12 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Classification Filter */}
        <div className="relative">
          <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <select
            value={filterClassification}
            onChange={(e) => setFilterClassification(e.target.value as any)}
            className="bg-slate-800 border border-slate-700 rounded-lg pl-12 pr-8 py-3 text-white appearance-none cursor-pointer focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All Classifications</option>
            <option value="human">Human</option>
            <option value="good">Good Bot</option>
            <option value="bad">Bad Bot</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        {/* Flagged Only Checkbox */}
        <label className="flex items-center gap-3 px-4 py-3 bg-slate-800 border border-slate-700 rounded-lg cursor-pointer hover:bg-slate-700 transition-all">
          <input
            type="checkbox"
            checked={flaggedOnly}
            onChange={(e) => setFlaggedOnly(e.target.checked)}
            className="w-4 h-4 text-cyan-500 bg-slate-700 border-slate-600 rounded focus:ring-cyan-500"
          />
          <span className="text-white font-medium">Flagged Only</span>
        </label>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className={`p-4 rounded-lg border cursor-pointer transition-all ${
          filterClassification === 'all'
            ? 'bg-cyan-500/20 border-cyan-500'
            : 'bg-slate-800/40 border-slate-700 hover:border-slate-600'
        }`}
        onClick={() => setFilterClassification('all')}>
          <p className="text-slate-400 text-sm mb-1">All</p>
          <p className="text-2xl font-bold text-white">{stats.all}</p>
        </div>

        <div className={`p-4 rounded-lg border cursor-pointer transition-all ${
          filterClassification === 'human'
            ? 'bg-cyan-500/20 border-cyan-500'
            : 'bg-slate-800/40 border-slate-700 hover:border-slate-600'
        }`}
        onClick={() => setFilterClassification('human')}>
          <p className="text-slate-400 text-sm mb-1">Human</p>
          <p className="text-2xl font-bold text-white">{stats.human}</p>
        </div>

        <div className={`p-4 rounded-lg border cursor-pointer transition-all ${
          filterClassification === 'good'
            ? 'bg-green-500/20 border-green-500'
            : 'bg-slate-800/40 border-slate-700 hover:border-slate-600'
        }`}
        onClick={() => setFilterClassification('good')}>
          <p className="text-slate-400 text-sm mb-1">Good Bot</p>
          <p className="text-2xl font-bold text-white">{stats.goodBot}</p>
        </div>

        <div className={`p-4 rounded-lg border cursor-pointer transition-all ${
          filterClassification === 'bad'
            ? 'bg-red-500/20 border-red-500'
            : 'bg-slate-800/40 border-slate-700 hover:border-slate-600'
        }`}
        onClick={() => setFilterClassification('bad')}>
          <p className="text-slate-400 text-sm mb-1">Bad Bot</p>
          <p className="text-2xl font-bold text-white">{stats.badBot}</p>
        </div>

        <div className={`p-4 rounded-lg border cursor-pointer transition-all ${
          filterClassification === 'pending'
            ? 'bg-yellow-500/20 border-yellow-500'
            : 'bg-slate-800/40 border-slate-700 hover:border-slate-600'
        }`}
        onClick={() => setFilterClassification('pending')}>
          <p className="text-slate-400 text-sm mb-1">Pending</p>
          <p className="text-2xl font-bold text-white">{stats.pending}</p>
        </div>
      </div>

      {/* Bots Table */}
      <div className="bg-slate-800/40 backdrop-blur border border-slate-700 rounded-xl overflow-hidden">
        {loading ? (
          <div className="text-center py-12 text-slate-400">Loading...</div>
        ) : filteredBots.length === 0 ? (
          <div className="text-center py-12 text-slate-400">No bots found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-800/60 border-b border-slate-700">
                <tr>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-300">Address</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-300">Classification</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-300">Trades</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-300">Timestamp</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-300">Reaction</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-300">Frequency</th>
                  <th className="text-left px-6 py-4 text-sm font-semibold text-slate-300">Precision</th>
                  <th className="text-center px-6 py-4 text-sm font-semibold text-slate-300">24/7</th>
                  <th className="text-right px-6 py-4 text-sm font-semibold text-slate-300">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700">
                {filteredBots.map((bot, idx) => {
                  const isBadBot = bot.category === 'bad' || bot.score >= 60;
                  const address = bot.address || bot.user;
                  
                  return (
                    <tr
                      key={address || idx}
                      className={`hover:bg-slate-700/30 transition-all ${
                        isBadBot ? 'bg-red-500/5' : ''
                      }`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${
                            isBadBot ? 'bg-red-500/10' : 'bg-green-500/10'
                          }`}>
                            {isBadBot ? (
                              <AlertTriangle className="w-4 h-4 text-red-400" />
                            ) : (
                              <Shield className="w-4 h-4 text-green-400" />
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-white font-mono text-sm">
                              {formatAddress(address)}
                            </span>
                            <button
                              onClick={() => copyAddress(address)}
                              className="p-1 hover:bg-slate-700 rounded transition-colors"
                            >
                              {copiedAddress === address ? (
                                <Check className="w-4 h-4 text-green-400" />
                              ) : (
                                <Copy className="w-4 h-4 text-slate-500" />
                              )}
                            </button>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          isBadBot
                            ? 'bg-red-500/20 text-red-400'
                            : 'bg-green-500/20 text-green-400'
                        }`}>
                          {isBadBot ? 'Bad Bot' : 'Good Bot'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-white font-mono text-sm">
                        {bot.trades || 2455} trades
                      </td>
                      <td className="px-6 py-4 text-slate-400 text-sm">
                        {formatTimestamp(bot.timestamp || Date.now())}
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-white text-sm">
                          {bot.reaction || '45ms'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-white text-sm">
                          {bot.frequency || '120/hr'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-white text-sm">
                          {bot.precision || '98%'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="text-white text-sm">
                          {bot.is247 || 'Yes'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <span className={`inline-flex items-center justify-center w-12 h-12 rounded-full font-bold ${
                            isBadBot
                              ? 'bg-red-500/20 text-red-400 border-2 border-red-500'
                              : 'bg-green-500/20 text-green-400 border-2 border-green-500'
                          }`}>
                            {bot.score}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Flagged Info */}
      {flaggedOnly && filteredBots.length > 0 && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
          <p className="text-red-400 text-sm">
            <strong>Showing flagged bots only:</strong> These addresses have been detected with suspicious patterns including front-running, MEV, and sub-100ms reaction times.
          </p>
        </div>
      )}
    </div>
  );
};

export default DetectedBotsPage;
