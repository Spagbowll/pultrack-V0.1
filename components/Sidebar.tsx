'use client';
import { useMarketData } from '@/hooks/useMarketData';

export default function Sidebar() {
  const { marketData, fearGreedIndex, loading } = useMarketData();

  const formatCurrency = (value: number) => {
    if (value >= 1e12) {
      return `$${(value / 1e12).toFixed(2)}T`;
    } else if (value >= 1e9) {
      return `$${(value / 1e9).toFixed(2)}B`;
    } else if (value >= 1e6) {
      return `$${(value / 1e6).toFixed(1)}M`;
    } else {
      return `$${(value / 1e3).toFixed(0)}K`;
    }
  };

  const getFearGreedColor = (index: number) => {
    if (index >= 75) return 'text-green-500';
    if (index >= 50) return 'text-yellow-500';
    if (index >= 25) return 'text-orange-400';
    return 'text-red-500';
  };

  const getFearGreedLabel = (index: number) => {
    if (index >= 75) return 'Extreme Greed';
    if (index >= 50) return 'Greed';
    if (index >= 25) return 'Fear';
    return 'Extreme Fear';
  };

  if (loading) {
    return (
      <div className="w-full lg:w-80 space-y-6">
        <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-gray-700 rounded w-3/4"></div>
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-4 bg-gray-700 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full lg:w-80 space-y-6">
      {/* Market Stats */}
      <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
        <h3 className="text-xl font-bold text-blue-400 mb-6 flex items-center">
          <span className="mr-2">📊</span> Global Market Stats
        </h3>
        
        <div className="space-y-4">
          <Stat 
            label="Total Market Cap" 
            value={formatCurrency(marketData?.total_market_cap.usd || 0)}
            change={marketData?.market_cap_change_percentage_24h_usd}
          />
          <Stat 
            label="24h Volume" 
            value={formatCurrency(marketData?.total_volume.usd || 0)}
          />
          <Stat 
            label="Bitcoin Dominance" 
            value={`${marketData?.market_cap_percentage.bitcoin?.toFixed(1) || '0.0'}%`}
          />
          <Stat 
            label="Ethereum Dominance" 
            value={`${marketData?.market_cap_percentage.ethereum?.toFixed(1) || '0.0'}%`}
          />
        </div>

        {/* Fear & Greed Index */}
        <div className="mt-6 p-4 bg-gray-800/50 rounded-lg">
          <h4 className="font-semibold mb-3 text-blue-400 flex items-center">
            <span className="mr-2">🎯</span> Fear & Greed Index
          </h4>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-2xl font-bold ${getFearGreedColor(fearGreedIndex)}`}>
              {fearGreedIndex}
            </span>
            <span className={`text-sm font-medium ${getFearGreedColor(fearGreedIndex)}`}>
              {getFearGreedLabel(fearGreedIndex)}
            </span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="h-2 rounded-full transition-all duration-500"
              style={{ 
                width: `${fearGreedIndex}%`,
                backgroundColor: fearGreedIndex >= 50 ? '#10b981' : '#ef4444'
              }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-2">
            Based on market volatility, momentum, and sentiment
          </p>
        </div>
      </div>

      {/* Live Updates */}
      <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
        <h4 className="font-semibold mb-4 text-blue-400 flex items-center">
          <span className="mr-2">🔔</span> Market Updates
        </h4>
        <div className="space-y-3 max-h-80 overflow-y-auto">
          <div className="flex items-start space-x-3 p-3 bg-gray-800/30 rounded-lg">
            <span className="text-lg flex-shrink-0">📈</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white font-medium">
                Market cap increased by {marketData?.market_cap_change_percentage_24h_usd?.toFixed(1) || '0.0'}%
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Last 24 hours
              </p>
            </div>
          </div>
          
          <div className="flex items-start space-x-3 p-3 bg-gray-800/30 rounded-lg">
            <span className="text-lg flex-shrink-0">🔥</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white font-medium">
                High trading volume detected
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {formatCurrency(marketData?.total_volume.usd || 0)} in 24h
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 p-3 bg-gray-800/30 rounded-lg">
            <span className="text-lg flex-shrink-0">⚡</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-white font-medium">
                Live data updates every 30 seconds
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Real-time market data
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-gray-900/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6">
        <h4 className="font-semibold mb-4 text-blue-400 flex items-center">
          <span className="mr-2">⚡</span> Quick Actions
        </h4>
        <div className="space-y-3">
          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors">
            Add to Portfolio
          </button>
          <button className="w-full bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-colors border border-gray-600">
            Set Price Alert
          </button>
          <button className="w-full bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-medium transition-colors border border-gray-600">
            Export Data
          </button>
        </div>
      </div>
    </div>
  );
}

interface StatProps {
  label: string;
  value: string;
  change?: number;
}

function Stat({ label, value, change }: StatProps) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-gray-400 text-sm">{label}</span>
      <div className="text-right">
        <span className="font-semibold text-white">{value}</span>
        {change !== undefined && (
          <div className={`text-xs ${change >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {change >= 0 ? '+' : ''}{change.toFixed(1)}%
          </div>
        )}
      </div>
    </div>
  );
}