# ⚡ PulseRanking

> Real-time PulseChain token tracker with live on-chain data, DEX integration, and professional analytics.

## ✅ Features

- **Live On-Chain Data**: Real-time token prices from PulseX DEX pairs
- **CoinGecko Integration**: Primary price source for WPLS and major tokens
- **Smart Token Search**: Search by contract address or symbol
- **Professional Analytics**: Market cap, liquidity, volume, holder count
- **PulseX Integration**: Direct pair data and reserves information
- **Responsive Design**: Works perfectly on mobile and desktop
- **Real-time Updates**: Live price feeds with automatic refresh

## 🔧 Architecture

### Backend API (Node.js/Express)
- **PulseChain RPC**: Direct blockchain queries for token metadata
- **PulseX DEX Integration**: Live pair reserves and liquidity data
- **Blockscout API**: Transaction history and holder analytics
- **CoinGecko API**: Primary price source for WPLS conversion
- **Smart Caching**: Redis/memory caching to avoid rate limits

### Frontend (Next.js/React)
- **TypeScript**: Full type safety for API responses
- **Real-time Search**: Instant token lookup with debounced queries
- **Professional UI**: Modern design with smooth animations
- **Mobile Responsive**: Optimized for all screen sizes
## 🚀 Run Locally

### Backend API Server
```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start the API server
node server/index.js
```

### Frontend Application
```bash
# Install frontend dependencies
npm install

# Start the development server
npm run dev
## 📡 API Endpoints

### Get Token Data
```
GET /api/token?address=0x...
```

**Response:**
```json
{
  "address": "0x...",
  "name": "Token Name",
  "symbol": "SYMBOL",
  "decimals": 18,
  "price": {
    "usd": 0.123456,
    "wpls": 0.000123,
    "change24h": 5.67
  },
  "volume24h": 123456.78,
  "liquidity": 987654.32,
  "marketCap": 12345678.90,
  "holders": 1234,
  "pair": {
    "address": "0x...",
    "reserveToken": "1000000000000000000000",
    "reserveWPLS": "500000000000000000000"
  },
  "chart": [...],
  "lastUpdated": "2024-01-01T00:00:00.000Z"
}
```

### Get Trending Tokens
```
GET /api/trending
```

## 🔗 Data Sources

1. **CoinGecko API**: Primary price source for WPLS
2. **PulseChain RPC**: Token metadata and smart contract calls
3. **PulseX Factory**: DEX pair discovery and reserves
4. **Blockscout API**: Transaction history and analytics

## 🚀 Deployment

### Railway Deployment
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

### Vercel Deployment
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy frontend
vercel --prod
```

## 🔧 Configuration

Key environment variables:
- `PULSECHAIN_RPC`: PulseChain RPC endpoint
- `BLOCKSCOUT_API`: Blockscout API base URL
- `REDIS_URL`: Redis connection string (optional)
- `PORT`: API server port

## 📊 Features in Detail

### Real-time Price Calculation
```javascript
tokenPriceInWPLS = reserveWPLS / reserveToken * (10^tokenDecimals)
tokenPriceInUSD = tokenPriceInWPLS * coinGeckoPulsePrice
liquidityUSD = (reserveWPLS / 1e18) * coinGeckoPulsePrice * 2
```

### Smart Caching Strategy
- Token data: 2 minutes
- WPLS price: 2 minutes  
- Trending tokens: 5 minutes
- Chart data: 1 hour

## 🛠️ Tech Stack

**Backend:**
- Node.js + Express
- Web3.js for blockchain interaction
- Axios for API calls
- Redis for caching
- Node-cron for scheduled tasks

**Frontend:**
- Next.js 14 + React 18
- TypeScript for type safety
- Tailwind CSS for styling
- Custom hooks for data management

## 📈 Roadmap

- [ ] Historical price charts (OHLC)
- [ ] Portfolio tracking
- [ ] Price alerts
- [ ] Token comparison tool
- [ ] Advanced analytics dashboard
- [ ] Mobile app (React Native)

---

Built with ❤️ for the PulseChain community