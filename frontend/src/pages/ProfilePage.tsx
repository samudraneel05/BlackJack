import React, { useState } from 'react';

export default function ProfilePage() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState('');
  const [wallet, setWallet] = useState('');

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center px-4">
      <div className="max-w-md w-full backdrop-blur-md bg-white/5 border border-white/10 rounded-xl p-8 shadow-xl">
        <h1 className="text-2xl font-bold mb-6">Profile</h1>
        <div className="mb-4">
          <label className="block text-white/70 mb-2 text-sm font-medium">Full Name</label>
          <input 
            type="text" 
            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:border-cyan-400 transition-colors" 
            value={fullName} 
            onChange={e => setFullName(e.target.value)} 
            placeholder="Enter your full name" 
          />
        </div>
        <div className="mb-4">
          <label className="block text-white/70 mb-2 text-sm font-medium">Email</label>
          <input 
            type="email" 
            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:border-cyan-400 transition-colors" 
            value={email} 
            onChange={e => setEmail(e.target.value)} 
            placeholder="Enter your email" 
          />
        </div>
        <div className="mb-4">
          <label className="block text-white/70 mb-2 text-sm font-medium">Gender</label>
          <select 
            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:border-cyan-400 transition-colors" 
            value={gender} 
            onChange={e => setGender(e.target.value)}
          >
            <option value="" className="bg-gray-900">Select</option>
            <option value="male" className="bg-gray-900">Male</option>
            <option value="female" className="bg-gray-900">Female</option>
            <option value="other" className="bg-gray-900">Other</option>
            <option value="prefer_not_to_say" className="bg-gray-900">Prefer not to say</option>
          </select>
        </div>
        <div className="mb-4">
          <label className="block text-white/70 mb-2 text-sm font-medium">Wallet Address</label>
          <input 
            type="text" 
            className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-white/40 focus:outline-none focus:border-cyan-400 transition-colors font-mono text-sm" 
            value={wallet} 
            onChange={e => setWallet(e.target.value)} 
            placeholder="0x..." 
          />
        </div>
        <button className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white font-semibold py-3 px-4 rounded-lg mt-4 transition-all">
          Save Profile
        </button>
      </div>
    </div>
  );
}
