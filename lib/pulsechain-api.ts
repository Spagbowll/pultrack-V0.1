import axios from 'axios';

const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-api-domain.com' 
  : 'http://localhost:3001';

export interface PulseChainTokenData {
  address: string;
  name: string;
  symbol: string;
  decimals: number;
  price: {
    usd: number;
    wpls: number;
    change24h: number;
  };
  volume24h: number;
  liquidity: number;
  marketCap: number;
  holders: number;
  pair: {
    address: string;
    reserveToken: string;
    reserveWPLS: string;
  };
  chart: ChartDataPoint[];
  lastUpdated: string;
}

export interface ChartDataPoint {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface TrendingToken {
  address: string;
  name: string;
  symbol: string;
  volume24h: number;
  priceChange24h: number;
}

class PulseChainAPI {
  private baseURL: string;

  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async getTokenData(address: string): Promise<PulseChainTokenData> {
    try {
      const response = await axios.get(`${this.baseURL}/api/token`, {
        params: { address },
        timeout: 10000
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching token data:', error);
      throw new Error('Failed to fetch token data');
    }
  }

  async getTrendingTokens(): Promise<TrendingToken[]> {
    try {
      const response = await axios.get(`${this.baseURL}/api/trending`, {
        timeout: 10000
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching trending tokens:', error);
      throw new Error('Failed to fetch trending tokens');
    }
  }

  async searchToken(query: string): Promise<PulseChainTokenData | null> {
    // If query looks like an address, fetch directly
    if (query.startsWith('0x') && query.length === 42) {
      try {
        return await this.getTokenData(query);
      } catch (error) {
        return null;
      }
    }

    // For symbol/name search, you'd implement a search endpoint
    // For now, return null for non-address queries
    return null;
  }

  isValidAddress(address: string): boolean {
    return /^0x[a-fA-F0-9]{40}$/.test(address);
  }
}

export const pulseChainAPI = new PulseChainAPI();

// React hook for token data
export function usePulseChainToken(address: string | null) {
  const [data, setData] = React.useState<PulseChainTokenData | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!address || !pulseChainAPI.isValidAddress(address)) {
      setData(null);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    pulseChainAPI.getTokenData(address)
      .then(tokenData => {
        setData(tokenData);
        setError(null);
      })
      .catch(err => {
        setError(err.message);
        setData(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [address]);

  return { data, loading, error };
}

// React hook for trending tokens
export function useTrendingTokens() {
  const [data, setData] = React.useState<TrendingToken[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    pulseChainAPI.getTrendingTokens()
      .then(trending => {
        setData(trending);
        setError(null);
      })
      .catch(err => {
        setError(err.message);
        setData([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return { data, loading, error, refetch: () => {
    setLoading(true);
    pulseChainAPI.getTrendingTokens()
      .then(setData)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }};
}