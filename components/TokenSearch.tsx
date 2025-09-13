'use client';
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { pulseChainAPI, PulseChainTokenData } from '@/lib/pulsechain-api';

interface TokenSearchProps {
  onTokenSelect: (token: PulseChainTokenData) => void;
  className?: string;
}

export default function TokenSearch({ onTokenSelect, className = '' }: TokenSearchProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<PulseChainTokenData[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Popular token addresses for quick access
  const popularTokens = [
    { symbol: 'WPLS', address: '0xA1077a294dDE1B09bB078844df40758a5D0f9a27', name: 'Wrapped PLS' },
    { symbol: 'HEX', address: '0x2fa878Ab3F87CC1C9737Fc071108F904c0B0C95d', name: 'HEX' },
    { symbol: 'PLSX', address: '0x95B303987A60C71504D99Aa1b13B4DA07b0790ab', name: 'PulseX' },
  ];

  const searchToken = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      setShowResults(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // If it's an address, search directly
      if (pulseChainAPI.isValidAddress(searchQuery)) {
        const tokenData = await pulseChainAPI.getTokenData(searchQuery);
        setResults([tokenData]);
        setShowResults(true);
      } else {
        // Search by symbol in popular tokens
        const filtered = popularTokens.filter(token => 
          token.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
          token.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
        
        if (filtered.length > 0) {
          const tokenDataPromises = filtered.map(token => 
            pulseChainAPI.getTokenData(token.address).catch(() => null)
          );
          const tokenData = await Promise.all(tokenDataPromises);
          const validTokens = tokenData.filter(Boolean) as PulseChainTokenData[];
          setResults(validTokens);
          setShowResults(true);
        } else {
          setResults([]);
          setShowResults(true);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
      setResults([]);
      setShowResults(true);
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query) {
        searchToken(query);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [query, searchToken]);

  // Handle click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleTokenSelect = (token: PulseChainTokenData) => {
    onTokenSelect(token);
    setQuery('');
    setShowResults(false);
    setResults([]);
  };

  const formatPrice = (price: number) => {
    if (price < 0.000001) return `$${price.toExponential(2)}`;
    if (price < 0.01) return `$${price.toFixed(6)}`;
    if (price < 1) return `$${price.toFixed(4)}`;
    return `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query && setShowResults(true)}
          placeholder="Search by token address or symbol..."
          className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-3 pl-12 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
          {loading ? (
            <div className="animate-spin w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full"></div>
          ) : (
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          )}
        </div>
      </div>

      {/* Search Results */}
      {showResults && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-gray-800 border border-gray-600 rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto">
          {error && (
            <div className="p-4 text-red-400 text-sm border-b border-gray-700">
              ⚠️ {error}
            </div>
          )}
          
          {results.length === 0 && !loading && !error && (
            <div className="p-4 text-gray-400 text-sm text-center">
              {query ? 'No tokens found' : 'Start typing to search...'}
            </div>
          )}

          {results.map((token) => (
            <button
              key={token.address}
              onClick={() => handleTokenSelect(token)}
              className="w-full p-4 text-left hover:bg-gray-700 transition-colors border-b border-gray-700 last:border-b-0"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                      {token.symbol.slice(0, 2)}
                    </div>
                    <div>
                      <div className="font-semibold text-white">{token.name}</div>
                      <div className="text-sm text-gray-400">{token.symbol}</div>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-gray-500 font-mono">
                    {token.address}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-white">
                    {formatPrice(token.price.usd)}
                  </div>
                  <div className={`text-sm ${token.price.change24h >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {token.price.change24h >= 0 ? '+' : ''}{token.price.change24h.toFixed(2)}%
                  </div>
                </div>
              </div>
            </button>
          ))}

          {/* Popular tokens when no query */}
          {!query && (
            <div className="p-4 border-t border-gray-700">
              <div className="text-sm text-gray-400 mb-3">Popular Tokens:</div>
              <div className="space-y-2">
                {popularTokens.map((token) => (
                  <button
                    key={token.address}
                    onClick={() => searchToken(token.address)}
                    className="w-full text-left p-2 rounded hover:bg-gray-700 transition-colors"
                  >
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        {token.symbol.slice(0, 2)}
                      </div>
                      <span className="text-white text-sm">{token.symbol}</span>
                      <span className="text-gray-400 text-xs">- {token.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}