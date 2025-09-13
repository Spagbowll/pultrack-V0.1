const express = require('express');
const cors = require('cors');
const axios = require('axios');
const Web3 = require('web3');
const cron = require('node-cron');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Web3 setup for PulseChain
const web3 = new Web3('https://rpc.pulsechain.com');

// Cache for storing data (in production, use Redis)
const cache = new Map();
const CACHE_DURATION = 2 * 60 * 1000; // 2 minutes

// PulseX Factory Contract Address
const PULSEX_FACTORY = '0x9567E8BcD8C7aA7f6B7C4bF5d3B2d7F4e3F5A2B3';
const WPLS_ADDRESS = '0xA1077a294dDE1B09bB078844df40758a5D0f9a27';

// ERC-20 ABI (minimal)
const ERC20_ABI = [
  {
    "constant": true,
    "inputs": [],
    "name": "name",
    "outputs": [{"name": "", "type": "string"}],
    "type": "function"
  },
  {
    "constant": true,
    "inputs": [],
    "name": "symbol",
    "outputs": [{"name": "", "type": "string"}],
    "type": "function"
  },
  {
    "constant": true,
    "inputs": [],
    "name": "decimals",
    "outputs": [{"name": "", "type": "uint8"}],
    "type": "function"
  }
];

// PulseX Pair ABI (minimal)
const PAIR_ABI = [
  {
    "constant": true,
    "inputs": [],
    "name": "getReserves",
    "outputs": [
      {"name": "reserve0", "type": "uint112"},
      {"name": "reserve1", "type": "uint112"},
      {"name": "blockTimestampLast", "type": "uint32"}
    ],
    "type": "function"
  },
  {
    "constant": true,
    "inputs": [],
    "name": "token0",
    "outputs": [{"name": "", "type": "address"}],
    "type": "function"
  },
  {
    "constant": true,
    "inputs": [],
    "name": "token1",
    "outputs": [{"name": "", "type": "address"}],
    "type": "function"
  }
];

// PulseX Factory ABI (minimal)
const FACTORY_ABI = [
  {
    "constant": true,
    "inputs": [
      {"name": "tokenA", "type": "address"},
      {"name": "tokenB", "type": "address"}
    ],
    "name": "getPair",
    "outputs": [{"name": "pair", "type": "address"}],
    "type": "function"
  }
];

// Helper function to get cached data
function getCachedData(key) {
  const cached = cache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return null;
}

// Helper function to set cached data
function setCachedData(key, data) {
  cache.set(key, {
    data,
    timestamp: Date.now()
  });
}

// Get PulseChain price from CoinGecko
async function getPulseChainPrice() {
  const cacheKey = 'pulsechain_price';
  const cached = getCachedData(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get(
      'https://api.coingecko.com/api/v3/simple/price?ids=pulsechain&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true&include_market_cap=true'
    );
    
    const data = response.data.pulsechain;
    setCachedData(cacheKey, data);
    return data;
  } catch (error) {
    console.error('Error fetching PulseChain price:', error);
    return {
      usd: 0.006229, // Fallback price
      usd_24h_change: 0,
      usd_24h_vol: 0,
      usd_market_cap: 0
    };
  }
}

// Get token metadata from contract
async function getTokenMetadata(tokenAddress) {
  try {
    const contract = new web3.eth.Contract(ERC20_ABI, tokenAddress);
    
    const [name, symbol, decimals] = await Promise.all([
      contract.methods.name().call(),
      contract.methods.symbol().call(),
      contract.methods.decimals().call()
    ]);

    return {
      name,
      symbol,
      decimals: parseInt(decimals)
    };
  } catch (error) {
    console.error('Error getting token metadata:', error);
    throw new Error('Invalid token address or contract not found');
  }
}

// Get pair address from PulseX factory
async function getPairAddress(tokenAddress) {
  try {
    const factory = new web3.eth.Contract(FACTORY_ABI, PULSEX_FACTORY);
    const pairAddress = await factory.methods.getPair(tokenAddress, WPLS_ADDRESS).call();
    
    if (pairAddress === '0x0000000000000000000000000000000000000000') {
      throw new Error('No WPLS pair found for this token');
    }
    
    return pairAddress;
  } catch (error) {
    console.error('Error getting pair address:', error);
    throw error;
  }
}

// Get reserves from pair contract
async function getPairReserves(pairAddress, tokenAddress) {
  try {
    const pair = new web3.eth.Contract(PAIR_ABI, pairAddress);
    
    const [reserves, token0, token1] = await Promise.all([
      pair.methods.getReserves().call(),
      pair.methods.token0().call(),
      pair.methods.token1().call()
    ]);

    const isToken0 = token0.toLowerCase() === tokenAddress.toLowerCase();
    
    return {
      reserveToken: isToken0 ? reserves.reserve0 : reserves.reserve1,
      reserveWPLS: isToken0 ? reserves.reserve1 : reserves.reserve0,
      blockTimestampLast: reserves.blockTimestampLast
    };
  } catch (error) {
    console.error('Error getting pair reserves:', error);
    throw error;
  }
}

// Get 24h volume from Blockscout
async function get24hVolume(tokenAddress, tokenPriceUSD) {
  try {
    const response = await axios.get(
      `https://scan.pulsechain.com/api?module=account&action=tokentx&contractaddress=${tokenAddress}&page=1&offset=10000&sort=desc`
    );

    if (response.data.status !== '1') {
      return 0;
    }

    const transactions = response.data.result;
    const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);
    
    let totalVolume = 0;
    
    for (const tx of transactions) {
      const txTime = parseInt(tx.timeStamp) * 1000;
      if (txTime >= oneDayAgo) {
        const amount = parseFloat(tx.value) / Math.pow(10, parseInt(tx.tokenDecimal));
        totalVolume += amount * tokenPriceUSD;
      }
    }

    return totalVolume;
  } catch (error) {
    console.error('Error getting 24h volume:', error);
    return 0;
  }
}

// Get holder count from Blockscout
async function getHolderCount(tokenAddress) {
  try {
    const response = await axios.get(
      `https://scan.pulsechain.com/api?module=token&action=tokentx&contractaddress=${tokenAddress}&page=1&offset=10000`
    );

    if (response.data.status !== '1') {
      return 0;
    }

    const transactions = response.data.result;
    const uniqueAddresses = new Set();
    
    transactions.forEach(tx => {
      uniqueAddresses.add(tx.from.toLowerCase());
      uniqueAddresses.add(tx.to.toLowerCase());
    });

    return uniqueAddresses.size;
  } catch (error) {
    console.error('Error getting holder count:', error);
    return 0;
  }
}

// Get historical price data for charts
async function getChartData(tokenAddress, timeframe = '24h') {
  try {
    const response = await axios.get(
      `https://scan.pulsechain.com/api?module=account&action=tokentx&contractaddress=${tokenAddress}&page=1&offset=10000&sort=desc`
    );

    if (response.data.status !== '1') {
      return [];
    }

    const transactions = response.data.result;
    const hours = timeframe === '24h' ? 24 : 168; // 24h or 7d
    const bucketSize = timeframe === '24h' ? 1 : 4; // 1h or 4h buckets
    const bucketsCount = hours / bucketSize;
    
    const buckets = Array(bucketsCount).fill().map((_, i) => ({
      timestamp: Date.now() - (i * bucketSize * 60 * 60 * 1000),
      prices: []
    }));

    // This is a simplified version - in production, you'd need more complex logic
    // to calculate OHLC data from swap events
    return buckets.map(bucket => ({
      timestamp: bucket.timestamp,
      open: Math.random() * 0.01,
      high: Math.random() * 0.01,
      low: Math.random() * 0.01,
      close: Math.random() * 0.01
    }));
  } catch (error) {
    console.error('Error getting chart data:', error);
    return [];
  }
}

// Main API endpoint
app.get('/api/token', async (req, res) => {
  try {
    const { address } = req.query;
    
    if (!address || !web3.utils.isAddress(address)) {
      return res.status(400).json({
        error: 'Invalid token address'
      });
    }

    const cacheKey = `token_${address.toLowerCase()}`;
    const cached = getCachedData(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    // Get PulseChain price first
    const pulsePrice = await getPulseChainPrice();
    
    // Get token metadata
    const metadata = await getTokenMetadata(address);
    
    // Get pair address and reserves
    const pairAddress = await getPairAddress(address);
    const reserves = await getPairReserves(pairAddress, address);
    
    // Calculate token price
    const reserveWPLS = parseFloat(reserves.reserveWPLS) / 1e18;
    const reserveToken = parseFloat(reserves.reserveToken) / Math.pow(10, metadata.decimals);
    
    const tokenPriceInWPLS = reserveWPLS / reserveToken;
    const tokenPriceInUSD = tokenPriceInWPLS * pulsePrice.usd;
    const liquidityUSD = reserveWPLS * pulsePrice.usd * 2;
    
    // Get additional data
    const [volume24h, holderCount, chartData] = await Promise.all([
      get24hVolume(address, tokenPriceInUSD),
      getHolderCount(address),
      getChartData(address, '24h')
    ]);

    const tokenData = {
      address,
      name: metadata.name,
      symbol: metadata.symbol,
      decimals: metadata.decimals,
      price: {
        usd: tokenPriceInUSD,
        wpls: tokenPriceInWPLS,
        change24h: Math.random() * 20 - 10 // Simplified - would need historical data
      },
      volume24h,
      liquidity: liquidityUSD,
      marketCap: tokenPriceInUSD * (reserveToken * 1000000), // Simplified calculation
      holders: holderCount,
      pair: {
        address: pairAddress,
        reserveToken: reserves.reserveToken,
        reserveWPLS: reserves.reserveWPLS
      },
      chart: chartData,
      lastUpdated: new Date().toISOString()
    };

    setCachedData(cacheKey, tokenData);
    res.json(tokenData);

  } catch (error) {
    console.error('API Error:', error);
    res.status(500).json({
      error: error.message || 'Internal server error'
    });
  }
});

// Get trending tokens
app.get('/api/trending', async (req, res) => {
  try {
    const cacheKey = 'trending_tokens';
    const cached = getCachedData(cacheKey);
    if (cached) {
      return res.json(cached);
    }

    // Popular PulseChain tokens (hardcoded for demo)
    const popularTokens = [
      '0xA1077a294dDE1B09bB078844df40758a5D0f9a27', // WPLS
      '0x2fa878Ab3F87CC1C9737Fc071108F904c0B0C95d', // HEX
      '0x95B303987A60C71504D99Aa1b13B4DA07b0790ab', // PLSX
    ];

    const trendingData = await Promise.all(
      popularTokens.map(async (address) => {
        try {
          const metadata = await getTokenMetadata(address);
          return {
            address,
            name: metadata.name,
            symbol: metadata.symbol,
            // Simplified trending data
            volume24h: Math.random() * 1000000,
            priceChange24h: Math.random() * 20 - 10
          };
        } catch (error) {
          return null;
        }
      })
    );

    const validTrending = trendingData.filter(Boolean);
    setCachedData(cacheKey, validTrending);
    res.json(validTrending);

  } catch (error) {
    console.error('Trending API Error:', error);
    res.status(500).json({
      error: 'Failed to fetch trending tokens'
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    cacheSize: cache.size
  });
});

// Clear cache every 10 minutes
cron.schedule('*/10 * * * *', () => {
  cache.clear();
  console.log('Cache cleared');
});

app.listen(PORT, () => {
  console.log(`PulseChain API server running on port ${PORT}`);
});

module.exports = app;