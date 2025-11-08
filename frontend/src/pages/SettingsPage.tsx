import React, { useState } from 'react';

export default function SettingsPage() {
  const [gmailConnected, setGmailConnected] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [theme, setTheme] = useState('dark');

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-4">
      <div className="max-w-md w-full backdrop-blur-md bg-white/5 border border-white/10 rounded-xl p-8 shadow-xl">
        <h1 className="text-2xl font-bold mb-6">Settings</h1>
        <div className="mb-6">
          <label className="block text-white/70 mb-3 text-sm font-medium">Connect Gmail Account</label>
          <button
            className={`w-full py-3 rounded-lg font-semibold transition-all ${
              gmailConnected 
                ? 'bg-green-500/20 border border-green-500/40 text-green-400' 
                : 'bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white'
            }`}
            onClick={() => setGmailConnected(!gmailConnected)}
          >
            {gmailConnected ? '✓ Gmail Connected' : 'Connect Gmail'}
          </button>
        </div>
        <div className="mb-6">
          <label className="block text-white/70 mb-3 text-sm font-medium">Notifications</label>
          <div className="flex items-center gap-3 p-4 bg-white/5 border border-white/10 rounded-lg">
            <input 
              type="checkbox" 
              checked={notifications} 
              onChange={e => setNotifications(e.target.checked)}
              className="w-5 h-5 accent-cyan-500"
            />
            <span className="text-white">Enable notifications</span>
          </div>
        </div>
        <div className="mb-6">
          <label className="block text-white/70 mb-3 text-sm font-medium">Theme</label>
          <select 
            className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-cyan-400 transition-colors" 
            value={theme} 
            onChange={e => setTheme(e.target.value)}
          >
            <option value="dark" className="bg-gray-900">Dark</option>
            <option value="light" className="bg-gray-900">Light</option>
          </select>
        </div>
        <button className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white font-semibold py-3 px-4 rounded-lg mt-4 transition-all">
          Save Settings
        </button>
      </div>
    </div>
  );
}
