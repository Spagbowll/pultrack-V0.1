'use client';
import React from 'react';
import { PulseChainTokenData } from '@/lib/pulsechain-api';

interface TokenCardProps {
  token: PulseChainTokenData;
  onClose?: () => void;
}

export default function TokenCard({ token, onClose }: TokenCardProps) {
  const formatPrice = (price: number) => {
    if (price < 0.000001) return `$${price.toExponential(2)}`;
    if (price < 0.01) return `$${price.toFixed(6)}`;
    if (price < 1) return `$${price.toFixed(4)}`;
    return `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatLargeNumber = (num: number) => {
    if (num >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
    if (num >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `$${(num / 1e6).toFixed(1)}M`;
    if (num >= 1e3) return `$${(num / 1e3).toFixed(0)}K`;
    return `$${num.toFixed(2)}`;
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <div className="bg-gray-900/95 backdrop-blur-sm border border-gray-700 rounded-xl p-6 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-green-500 rounded-full flex items-center justify-center text-white text-lg font-bold">
            {token.symbol.slice(0, 2)}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">{token.name}</h2>
            <div className="flex items-center space-x-2">
              <span className="text-gray-400 text-lg">{token.symbol}</span>
              <span className="text-xs text-gray-500 font-mono bg-gray-800 px-2 py-1 rounded">
                {formatAddress(token.address)}
              </span>
            </div>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors p-2"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Price Section */}
      <div className="mb-6">
        <div className="flex items-baseline space-x-4 mb-2">
          <span className="text-4xl font-bold text-white">
            {formatPrice(token.price.usd)}
          </span>
          <span className={`text-lg font-semibold ${token.price.change24h >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {token.price.change24h >= 0 ? '+' : ''}{token.price.change24h.toFixed(2)}%
          </span>
        </div>
        <div className="text-gray-400">
          {token.price.wpls.toFixed(6)} WPLS
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-800/50 rounded-lg p-4">
          <div className="text-gray-400 text-sm mb-1">Market Cap</div>
          <div className="text-white font-semibold text-lg">
            {formatLargeNumber(token.marketCap)}
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4">
          <div className="text-gray-400 text-sm mb-1">24h Volume</div>
          <div className="text-white font-semibold text-lg">
            {formatLargeNumber(token.volume24h)}
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4">
          <div className="text-gray-400 text-sm mb-1">Liquidity</div>
          <div className="text-white font-semibold text-lg">
            {formatLargeNumber(token.liquidity)}
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4">
          <div className="text-gray-400 text-sm mb-1">Holders</div>
          <div className="text-white font-semibold text-lg">
            {token.holders.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Pair Information */}
      <div className="bg-gray-800/30 rounded-lg p-4 mb-6">
        <h3 className="text-white font-semibold mb-3 flex items-center">
          <span className="mr-2">🔄</span> PulseX Pair
        </h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">Pair Address:</span>
            <span className="text-white font-mono">{formatAddress(token.pair.address)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Token Reserve:</span>
            <span className="text-white">
              {(parseFloat(token.pair.reserveToken) / Math.pow(10, token.decimals)).toLocaleString()} {token.symbol}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">WPLS Reserve:</span>
            <span className="text-white">
              {(parseFloat(token.pair.reserveWPLS) / 1e18).toLocaleString()} WPLS
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex space-x-3">
        <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-medium transition-colors">
          Add to Watchlist
        </button>
        <button className="flex-1 bg-gray-800 hover:bg-gray-700 text-white px-4 py-3 rounded-lg font-medium transition-colors border border-gray-600">
          View on PulseX
        </button>
      </div>

      {/* Last Updated */}
      <div className="mt-4 text-xs text-gray-500 text-center">
        Last updated: {new Date(token.lastUpdated).toLocaleString()}
      </div>
    </div>
  );
}