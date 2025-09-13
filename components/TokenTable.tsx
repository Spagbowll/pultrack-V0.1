'use client';
import { useState, useMemo } from 'react';
import { useTokenData } from '@/hooks/useTokenData';
import { TokenData } from '@/lib/api';

export default function TokenTable() {
  const { tokens, loading, error, lastUpdated } = useTokenData();
  const [sortBy, setSortBy] = useState<keyof TokenData>('market_cap_rank');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [searchTerm, setSearchTerm] = useState('');
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const handleSort = (column: keyof TokenData) => {
    if (sortBy === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortDirection(column === 'market_cap_rank' ? 'asc' : 'desc');
    }
  };

  const toggleFavorite = (tokenId: string) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(tokenId)) {
      newFavorites.delete(tokenId);
    } else {
      newFavorites.add(tokenId);
    }
    setFavorites(newFavorites);
  };

  const filteredAndSortedTokens = useMemo(() => {
    let filtered = tokens.filter(token =>
      token.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      token.symbol.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      
      if (typeof aValue === 'string') aValue = aValue.toLowerCase();
      if (typeof bValue === 'string') bValue = bValue.toLowerCase();
      
      if (sortDirection === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }, [tokens, searchTerm, sortBy, sortDirection]);

  const formatPrice = (price: number) => {
    if (price < 0.01) {
      return `$${price.toFixed(6)}`;
    } else if (price < 1) {
      return `$${price.toFixed(4)}`;
    } else {
      return `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
  };

  const formatMarketCap = (marketCap: number) => {
    if (marketCap >= 1e12) {
      return `$${(marketCap / 1e12).toFixed(2)}T`;
    } else if (marketCap >= 1e9) {
      return `$${(marketCap / 1e9).toFixed(2)}B`;
    } else if (marketCap >= 1e6) {
      return `$${(marketCap / 1e6).toFixed(1)}M`;
    } else {
      return `$${(marketCap / 1e3).toFixed(0)}K`;
    }
  };

  const renderSparkline = (sparklineData?: { price: number[] }) => {
    if (!sparklineData?.price || sparklineData.price.length === 0) {
      return <div className="w-20 h-8 bg-gray-700 rounded animate-pulse" />;
    }

    const prices = sparklineData.price.slice(-24); // Last 24 hours
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice;
    
    if (priceRange === 0) {
      return <div className="w-20 h-8 flex items-center justify-center text-gray-500 text-xs">—</div>;
    }

    const isPositive = prices[prices.length - 1] > prices[0];

    return (
      <div className="flex items-end h-8 w-20 space-x-0.5">
        {prices.map((price, i) => {
          const height = ((price - minPrice) / priceRange) * 100;
          return (
            <div
              key={i}
              className="flex-1 rounded-sm transition-all duration-300"
              style={{
                height: `${Math.max(10, height)}%`,
                backgroundColor: isPositive ? '#10b981' : '#ef4444',
                opacity: 0.6 + (i / prices.length) * 0.4,
              }}
            />
          );
        })}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-700 rounded w-1/4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-700 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-8 text-center">
        <div className="text-red-400 mb-4">⚠️ Error loading data</div>
        <p className="text-gray-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-gray-700">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">Live Token Prices</h2>
            <p className="text-sm text-gray-400">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder="Search tokens..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full sm:w-64 bg-gray-800 border border-gray-600 rounded-lg px-4 py-2 pl-10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
              🔍
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-white">
          <thead className="bg-gray-800/50">
            <tr className="text-left">
              <th className="px-6 py-4 text-gray-300 font-medium">#</th>
              <th className="px-6 py-4 text-gray-300 font-medium">Token</th>
              <th 
                className="px-6 py-4 text-gray-300 font-medium cursor-pointer hover:text-blue-400 transition-colors"
                onClick={() => handleSort('current_price')}
              >
                Price {sortBy === 'current_price' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th 
                className="px-6 py-4 text-gray-300 font-medium cursor-pointer hover:text-blue-400 transition-colors"
                onClick={() => handleSort('price_change_percentage_24h')}
              >
                24h % {sortBy === 'price_change_percentage_24h' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th 
                className="px-6 py-4 text-gray-300 font-medium cursor-pointer hover:text-blue-400 transition-colors"
                onClick={() => handleSort('total_volume')}
              >
                24h Volume {sortBy === 'total_volume' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th 
                className="px-6 py-4 text-gray-300 font-medium cursor-pointer hover:text-blue-400 transition-colors"
                onClick={() => handleSort('market_cap')}
              >
                Market Cap {sortBy === 'market_cap' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th className="px-6 py-4 text-gray-300 font-medium">Last 24h</th>
              <th className="px-6 py-4 text-gray-300 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {filteredAndSortedTokens.map((token, index) => (
              <tr 
                key={token.id} 
                className="border-b border-gray-700/50 hover:bg-gray-800/30 transition-colors"
              >
                <td className="px-6 py-4 text-gray-400">{token.market_cap_rank || index + 1}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    <img 
                      src={token.image} 
                      alt={token.name}
                      className="w-8 h-8 rounded-full mr-3"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = `https://via.placeholder.com/32/3b82f6/ffffff?text=${token.symbol.slice(0,2).toUpperCase()}`;
                      }}
                    />
                    <div>
                      <div className="font-semibold text-white">{token.name}</div>
                      <div className="text-gray-400 text-sm uppercase">{token.symbol}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 font-mono text-white">
                  {formatPrice(token.current_price)}
                </td>
                <td className="px-6 py-4">
                  <span className={`font-semibold ${
                    token.price_change_percentage_24h >= 0 ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {token.price_change_percentage_24h >= 0 ? '+' : ''}{token.price_change_percentage_24h?.toFixed(2) || '0.00'}%
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-300">
                  {formatMarketCap(token.total_volume)}
                </td>
                <td className="px-6 py-4 text-gray-300">
                  {formatMarketCap(token.market_cap)}
                </td>
                <td className="px-6 py-4">
                  {renderSparkline(token.sparkline_in_7d)}
                </td>
                <td className="px-6 py-4">
                  <button
                    onClick={() => toggleFavorite(token.id)}
                    className={`text-xl transition-all duration-200 hover:scale-110 ${
                      favorites.has(token.id)
                        ? 'text-yellow-500 hover:text-yellow-400' 
                        : 'text-gray-500 hover:text-yellow-500'
                    }`}
                  >
                    {favorites.has(token.id) ? '⭐' : '☆'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredAndSortedTokens.length === 0 && (
        <div className="p-8 text-center text-gray-400">
          No tokens found matching your search.
        </div>
      )}
    </div>
  );
}