import React from 'react';
import { ArrowRight, AlertTriangle, User, Bot } from 'lucide-react';

interface SandwichAttackFlowProps {
  frontrunTx: {
    hash: string;
    trader: string;
    gasPrice: string;
    amount: string;
  };
  victimTx: {
    hash: string;
    trader: string;
    gasPrice: string;
    amount: string;
  };
  backrunTx: {
    hash: string;
    trader: string;
    gasPrice: string;
    amount: string;
  };
  extractedValue: string;
}

const SandwichAttackFlow: React.FC<SandwichAttackFlowProps> = ({
  frontrunTx,
  victimTx,
  backrunTx,
  extractedValue
}) => {
  const formatAddress = (address: string) => {
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  const formatGwei = (wei: string) => {
    try {
      const gwei = parseFloat(wei) / 1e9;
      return `${gwei.toFixed(2)} Gwei`;
    } catch {
      return '0 Gwei';
    }
  };

  return (
    <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-8 border-2 border-red-200">
      <div className="flex items-center gap-2 mb-6">
        <AlertTriangle className="w-6 h-6 text-red-600" />
        <h3 className="text-xl font-bold text-gray-900">Sandwich Attack Pattern</h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-7 gap-4 items-center">
        {/* Frontrun Transaction */}
        <div className="lg:col-span-2 bg-white rounded-lg p-6 border-2 border-orange-400 shadow-lg">
          <div className="flex items-center gap-2 mb-3">
            <Bot className="w-5 h-5 text-orange-600" />
            <span className="font-bold text-orange-600">1. FRONTRUN</span>
          </div>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-gray-500">Attacker:</span>
              <code className="ml-2 text-orange-700 font-mono">{formatAddress(frontrunTx.trader)}</code>
            </div>
            <div>
              <span className="text-gray-500">Gas:</span>
              <span className="ml-2 font-semibold text-orange-700">{formatGwei(frontrunTx.gasPrice)}</span>
              <span className="ml-1 text-xs text-orange-500">⬆️ HIGH</span>
            </div>
            <div>
              <span className="text-gray-500">Amount:</span>
              <span className="ml-2 font-semibold">{frontrunTx.amount} ETH</span>
            </div>
          </div>
        </div>

        {/* Arrow */}
        <div className="lg:col-span-1 flex justify-center">
          <ArrowRight className="w-8 h-8 text-orange-500" />
        </div>

        {/* Victim Transaction */}
        <div className="lg:col-span-2 bg-white rounded-lg p-6 border-2 border-blue-400 shadow-lg">
          <div className="flex items-center gap-2 mb-3">
            <User className="w-5 h-5 text-blue-600" />
            <span className="font-bold text-blue-600">2. VICTIM</span>
          </div>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-gray-500">Trader:</span>
              <code className="ml-2 text-blue-700 font-mono">{formatAddress(victimTx.trader)}</code>
            </div>
            <div>
              <span className="text-gray-500">Gas:</span>
              <span className="ml-2 font-semibold text-blue-700">{formatGwei(victimTx.gasPrice)}</span>
              <span className="ml-1 text-xs text-blue-500">NORMAL</span>
            </div>
            <div>
              <span className="text-gray-500">Amount:</span>
              <span className="ml-2 font-semibold">{victimTx.amount} ETH</span>
            </div>
          </div>
        </div>

        {/* Arrow */}
        <div className="lg:col-span-1 flex justify-center">
          <ArrowRight className="w-8 h-8 text-red-500" />
        </div>

        {/* Backrun Transaction */}
        <div className="lg:col-span-2 bg-white rounded-lg p-6 border-2 border-red-400 shadow-lg">
          <div className="flex items-center gap-2 mb-3">
            <Bot className="w-5 h-5 text-red-600" />
            <span className="font-bold text-red-600">3. BACKRUN</span>
          </div>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-gray-500">Attacker:</span>
              <code className="ml-2 text-red-700 font-mono">{formatAddress(backrunTx.trader)}</code>
            </div>
            <div>
              <span className="text-gray-500">Gas:</span>
              <span className="ml-2 font-semibold text-red-700">{formatGwei(backrunTx.gasPrice)}</span>
            </div>
            <div>
              <span className="text-gray-500">Amount:</span>
              <span className="ml-2 font-semibold">{backrunTx.amount} ETH</span>
            </div>
          </div>
        </div>
      </div>

      {/* Attack Explanation */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg p-4">
          <h4 className="font-semibold text-gray-900 mb-2">Attack Mechanics</h4>
          <ol className="space-y-2 text-sm text-gray-700">
            <li className="flex gap-2">
              <span className="font-bold text-orange-600">1.</span>
              <span>Bot places <span className="font-semibold">BUY order</span> with high gas to execute first</span>
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-blue-600">2.</span>
              <span>Victim's transaction executes at worse price (price increased)</span>
            </li>
            <li className="flex gap-2">
              <span className="font-bold text-red-600">3.</span>
              <span>Bot <span className="font-semibold">SELLS</span> at profit from price impact</span>
            </li>
          </ol>
        </div>

        <div className="bg-gradient-to-br from-red-100 to-red-50 rounded-lg p-4 border-2 border-red-300">
          <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            Extracted Value
          </h4>
          <div className="text-center">
            <p className="text-4xl font-bold text-red-600">${extractedValue}</p>
            <p className="text-sm text-gray-600 mt-1">Profit from victim's trade</p>
          </div>
        </div>
      </div>

      {/* How to Protect */}
      <div className="mt-6 bg-green-50 rounded-lg p-4 border-2 border-green-200">
        <h4 className="font-semibold text-green-900 mb-2 flex items-center gap-2">
          🛡️ How to Protect Yourself
        </h4>
        <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-gray-700">
          <li className="flex items-start gap-2">
            <span className="text-green-600">✓</span>
            <span>Use <span className="font-semibold">Flashbots Protect RPC</span> for private transactions</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-600">✓</span>
            <span>Set appropriate <span className="font-semibold">slippage tolerance</span> (1-3%)</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-green-600">✓</span>
            <span>Trade during <span className="font-semibold">low network activity</span></span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default SandwichAttackFlow;
