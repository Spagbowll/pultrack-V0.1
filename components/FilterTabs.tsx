'use client';
import { useState } from 'react';

const tabs = [
  { id: 'all', label: 'All Tokens', icon: '📊' },
  { id: 'trending', label: 'Trending', icon: '🔥' },
  { id: 'gainers', label: 'Gainers', icon: '📈' },
  { id: 'losers', label: 'Losers', icon: '📉' },
  { id: 'new', label: 'New Listings', icon: '✨' },
  { id: 'favorites', label: 'Favorites', icon: '⭐' }
];

export default function FilterTabs() {
  const [activeTab, setActiveTab] = useState('all');

  return (
    <div className="mb-6">
      <div className="flex flex-wrap gap-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-primary-600 text-white shadow-lg'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700 hover:text-white border border-gray-600'
            }`}
          >
            <span>{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
      
      <div className="mt-3 text-sm text-gray-400">
        Showing {tabs.find(t => t.id === activeTab)?.label.toLowerCase()} • Updated every 3 seconds
      </div>
    </div>
  );
}