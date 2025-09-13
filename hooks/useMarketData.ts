'use client';
import { useState, useEffect } from 'react';
import { MarketData, fetchGlobalMarketData, fetchFearGreedIndex } from '@/lib/api';

export function useMarketData() {
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [fearGreedIndex, setFearGreedIndex] = useState<number>(65);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [market, fearGreed] = await Promise.all([
          fetchGlobalMarketData(),
          fetchFearGreedIndex()
        ]);
        
        setMarketData(market);
        setFearGreedIndex(fearGreed);
      } catch (error) {
        console.error('Error fetching market data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    
    // Update every 5 minutes
    const interval = setInterval(fetchData, 300000);
    
    return () => clearInterval(interval);
  }, []);

  return { marketData, fearGreedIndex, loading };
}