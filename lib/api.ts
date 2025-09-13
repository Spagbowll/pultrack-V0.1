const COINGECKO_API = 'https://api.coingecko.com/api/v3';

export interface TokenData {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  price_change_percentage_24h: number;
  total_volume: number;
  sparkline_in_7d?: {
    price: number[];
  };
}

export interface MarketData {
  total_market_cap: { usd: number };
  total_volume: { usd: number };
  market_cap_percentage: { [key: string]: number };
  market_cap_change_percentage_24h_usd: number;
}

// Pulsechain and related tokens
const PULSECHAIN_TOKENS = [
  'pulsechain',
  'hex',
  'pulsex',
  'wrapped-ethereum',
  'usd-coin',
  'tether',
  'chainlink',
  'uniswap',
  'aave',
  'compound-governance-token'
];

export async function fetchTokens(): Promise<TokenData[]> {
  try {
    const response = await fetch(
      `${COINGECKO_API}/coins/markets?vs_currency=usd&ids=${PULSECHAIN_TOKENS.join(',')}&order=market_cap_desc&per_page=50&page=1&sparkline=true&price_change_percentage=24h`
    );
    
    if (!response.ok) {
      throw new Error('Failed to fetch token data');
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching tokens:', error);
    // Return fallback data if API fails
    return getFallbackTokens();
  }
}

export async function fetchGlobalMarketData(): Promise<MarketData> {
  try {
    const response = await fetch(`${COINGECKO_API}/global`);
    
    if (!response.ok) {
      throw new Error('Failed to fetch market data');
    }
    
    const result = await response.json();
    return result.data;
  } catch (error) {
    console.error('Error fetching market data:', error);
    // Return fallback data if API fails
    return {
      total_market_cap: { usd: 2500000000000 },
      total_volume: { usd: 85000000000 },
      market_cap_percentage: { bitcoin: 52.1, ethereum: 17.8 },
      market_cap_change_percentage_24h_usd: 2.4
    };
  }
}

export async function fetchFearGreedIndex(): Promise<number> {
  try {
    const response = await fetch('https://api.alternative.me/fng/');
    
    if (!response.ok) {
      throw new Error('Failed to fetch fear & greed index');
    }
    
    const result = await response.json();
    return parseInt(result.data[0].value);
  } catch (error) {
    console.error('Error fetching fear & greed index:', error);
    return 65; // Fallback value
  }
}

function getFallbackTokens(): TokenData[] {
  return [
    {
      id: 'pulsechain',
      symbol: 'pls',
      name: 'PulseChain',
      image: 'https://assets.coingecko.com/coins/images/27565/thumb/PulseChain.png',
      current_price: 0.006229,
      market_cap: 120000000,
      market_cap_rank: 1,
      price_change_percentage_24h: 5.37,
      total_volume: 8500000,
      sparkline_in_7d: {
        price: Array.from({ length: 168 }, (_, i) => 0.006229 * (1 + Math.sin(i / 10) * 0.1))
      }
    },
    {
      id: 'hex',
      symbol: 'hex',
      name: 'HEX',
      image: 'https://assets.coingecko.com/coins/images/10103/thumb/HEX-logo.png',
      current_price: 0.0120,
      market_cap: 85000000,
      market_cap_rank: 2,
      price_change_percentage_24h: -3.19,
      total_volume: 4200000,
      sparkline_in_7d: {
        price: Array.from({ length: 168 }, (_, i) => 0.0120 * (1 + Math.sin(i / 8) * 0.12))
      }
    }
  ];
}