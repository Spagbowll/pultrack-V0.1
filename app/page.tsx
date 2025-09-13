import Header from '@/components/Header';
import TokenSearch from '@/components/TokenSearch';
import TokenCard from '@/components/TokenCard';
import { PulseChainTokenData } from '@/lib/pulsechain-api';
import { useState } from 'react';

export default function Home() {
  const [selectedToken, setSelectedToken] = useState<PulseChainTokenData | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <Header />
      
      {/* Hero Section */}
      <div className="pt-16 pb-12 px-6">
        <div className="max-w-7xl mx-auto text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            <span className="bg-gradient-to-r from-blue-400 via-green-400 to-blue-400 bg-clip-text text-transparent">
              Track PulseChain Tokens
            </span>
            <br />
            <span className="text-white">Like a Pro</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
            Real-time prices, liquidity, and on-chain data for PulseChain tokens. 
            Get live data from PulseX pairs and track your favorite tokens with professional-grade analytics.
          </p>
          
          {/* Quick Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
              <div className="text-2xl font-bold text-green-500">Live</div>
              <div className="text-sm text-gray-400">On-chain Data</div>
            </div>
            <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
              <div className="text-2xl font-bold text-blue-400">PulseX</div>
              <div className="text-sm text-gray-400">DEX Integration</div>
            </div>
            <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
              <div className="text-2xl font-bold text-yellow-500">24/7</div>
              <div className="text-sm text-gray-400">Price Updates</div>
            </div>
            <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-4">
              <div className="text-2xl font-bold text-white">Free</div>
              <div className="text-sm text-gray-400">Always</div>
            </div>
          </div>
        </div>
        
        {/* Token Search */}
        <div className="max-w-2xl mx-auto mb-8">
          <TokenSearch 
            onTokenSelect={setSelectedToken}
            className="w-full"
          />
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 pb-12">
        {selectedToken ? (
          <TokenCard 
            token={selectedToken} 
            onClose={() => setSelectedToken(null)}
          />
        ) : (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-2xl font-bold text-white mb-4">Search for a PulseChain Token</h2>
            <p className="text-gray-400 max-w-md mx-auto">
              Enter a token contract address or search by symbol to get real-time data, 
              liquidity information, and on-chain analytics.
            </p>
            
            {/* Popular tokens preview */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
              {[
                { symbol: 'WPLS', name: 'Wrapped PLS', address: '0xA1077a294dDE1B09bB078844df40758a5D0f9a27' },
                { symbol: 'HEX', name: 'HEX', address: '0x2fa878Ab3F87CC1C9737Fc071108F904c0B0C95d' },
                { symbol: 'PLSX', name: 'PulseX', address: '0x95B303987A60C71504D99Aa1b13B4DA07b0790ab' }
              ].map((token) => (
                <button
                  key={token.address}
                  onClick={() => {
                    // Trigger search for this token
                    const searchInput = document.querySelector('input[placeholder*="Search"]') as HTMLInputElement;
                    if (searchInput) {
                      searchInput.value = token.address;
                      searchInput.dispatchEvent(new Event('input', { bubbles: true }));
                    }
                  }}
                  className="bg-gray-800/50 hover:bg-gray-700/50 border border-gray-600 rounded-lg p-4 transition-colors"
                >
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center text-white font-bold mx-auto mb-2">
                    {token.symbol.slice(0, 2)}
                  </div>
                  <div className="text-white font-semibold">{token.symbol}</div>
                  <div className="text-gray-400 text-sm">{token.name}</div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}