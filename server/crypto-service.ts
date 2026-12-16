// Crypto service for real-time exchange rates and wallet operations
import { randomBytes } from "crypto";

const BASE58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

function randomBase58(length: number): string {
  const bytes = randomBytes(length);
  let out = "";
  for (let i = 0; i < length; i++) out += BASE58_ALPHABET[bytes[i] % 58];
  return out;
}

// Used only when the live price API is unreachable, so deposits/prices
// degrade gracefully instead of failing outright.
const FALLBACK_PRICES: Record<string, number> = {
  BTC: 45000,
  ETH: 1400,
  USDT: 1,
  USDC: 1,
  LTC: 40,
};

interface CryptoPrice {
  symbol: string;
  price: number;
  change24h: number;
  lastUpdated: Date;
}

interface CryptoServiceConfig {
  apiKey?: string;
  baseUrl: string;
}

interface WalletGenerationResult {
  address: string;
  privateKey: string;
  mnemonic?: string;
}

class CryptoService {
  private config: CryptoServiceConfig;
  private priceCache: Map<string, CryptoPrice> = new Map();
  private cacheExpiry = 60000; // 1 minute cache

  constructor(config: CryptoServiceConfig) {
    this.config = config;
  }

  async getCurrentPrice(symbol: string): Promise<number> {
    const cached = this.priceCache.get(symbol);
    if (cached && Date.now() - cached.lastUpdated.getTime() < this.cacheExpiry) {
      return cached.price;
    }

    try {
      // Using CoinGecko API for real-time prices (free tier available)
      const response = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${this.getCoingeckoId(symbol)}&vs_currencies=usd&include_24hr_change=true`
      );
      
      if (!response.ok) {
        throw new Error(`Price API error: ${response.status}`);
      }

      const data = await response.json();
      const coingeckoId = this.getCoingeckoId(symbol);
      
      if (!data[coingeckoId]) {
        throw new Error(`Price not found for ${symbol}`);
      }

      const price = data[coingeckoId].usd;
      const change24h = data[coingeckoId].usd_24h_change || 0;

      const priceData: CryptoPrice = {
        symbol,
        price,
        change24h,
        lastUpdated: new Date()
      };

      this.priceCache.set(symbol, priceData);
      return price;
    } catch (error) {
      console.error(`Failed to fetch price for ${symbol}:`, error);
      // Return cached price if available, otherwise a fallback quote
      // so deposits don't fail just because the price API is down.
      if (cached) {
        return cached.price;
      }
      const fallback = FALLBACK_PRICES[symbol.toUpperCase()];
      if (fallback) {
        console.warn(`Using fallback price for ${symbol}: ${fallback}`);
        return fallback;
      }
      throw new Error(`Unable to fetch current price for ${symbol}`);
    }
  }

  async getMultiplePrices(symbols: string[]): Promise<Record<string, CryptoPrice>> {
    const prices: Record<string, CryptoPrice> = {};
    
    try {
      const ids = symbols.map(s => this.getCoingeckoId(s)).join(',');
      const response = await fetch(
        `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`
      );
      
      if (!response.ok) {
        throw new Error(`Price API error: ${response.status}`);
      }

      const data = await response.json();
      
      for (const symbol of symbols) {
        const coingeckoId = this.getCoingeckoId(symbol);
        if (data[coingeckoId]) {
          const priceData: CryptoPrice = {
            symbol,
            price: data[coingeckoId].usd,
            change24h: data[coingeckoId].usd_24h_change || 0,
            lastUpdated: new Date()
          };
          prices[symbol] = priceData;
          this.priceCache.set(symbol, priceData);
        }
      }
    } catch (error) {
      console.error('Failed to fetch multiple prices:', error);
      // Return cached prices for failed requests
      for (const symbol of symbols) {
        const cached = this.priceCache.get(symbol);
        if (cached && !prices[symbol]) {
          prices[symbol] = cached;
        }
      }
    }

    // Fill any still-missing symbols with fallback quotes
    for (const symbol of symbols) {
      if (!prices[symbol]) {
        const fallback = FALLBACK_PRICES[symbol.toUpperCase()];
        if (fallback) {
          prices[symbol] = { symbol, price: fallback, change24h: 0, lastUpdated: new Date() };
        }
      }
    }

    return prices;
  }

  generateWalletAddress(cryptocurrency: string): WalletGenerationResult {
    // Generate format-valid demo wallet addresses (same rules as
    // validateAddress): BTC/LTC Base58, ETH-family 0x + 40 hex chars.
    switch (cryptocurrency.toLowerCase()) {
      case 'btc':
        return {
          address: `1${randomBase58(32)}`,
          privateKey: `K${randomBase58(50)}`
        };
      case 'eth':
      case 'usdt':
      case 'usdc':
        return {
          address: `0x${randomBytes(20).toString('hex')}`,
          privateKey: `0x${randomBytes(32).toString('hex')}`
        };
      case 'ltc':
        return {
          address: `L${randomBase58(32)}`,
          privateKey: `6${randomBase58(50)}`
        };
      default:
        throw new Error(`Unsupported cryptocurrency: ${cryptocurrency}`);
    }
  }

  validateAddress(address: string, cryptocurrency: string): boolean {
    switch (cryptocurrency.toLowerCase()) {
      case 'btc':
        return /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(address) || 
               /^bc1[a-z0-9]{39,59}$/.test(address);
      case 'eth':
      case 'usdc':
        return /^0x[a-fA-F0-9]{40}$/.test(address);
      case 'usdt':
        // ERC20 (0x…) or TRC20 (T… base58) USDT
        return /^0x[a-fA-F0-9]{40}$/.test(address) ||
               /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(address);
      case 'ltc':
        return /^[LM3][a-km-zA-HJ-NP-Z1-9]{26,33}$/.test(address) ||
               /^ltc1[a-z0-9]{39,59}$/.test(address);
      default:
        return false;
    }
  }

  calculateNetworkFee(cryptocurrency: string, priority: 'low' | 'medium' | 'high' = 'medium'): number {
    // Estimated network fees in the respective cryptocurrency
    const fees: Record<string, { low: number; medium: number; high: number }> = {
      'btc': { low: 0.0001, medium: 0.0003, high: 0.0008 },
      'eth': { low: 0.002, medium: 0.005, high: 0.01 },
      'usdt': { low: 0.002, medium: 0.005, high: 0.01 }, // ERC-20 USDT
      'usdc': { low: 0.002, medium: 0.005, high: 0.01 }, // ERC-20 USDC
      'ltc': { low: 0.001, medium: 0.002, high: 0.005 }
    };

    return fees[cryptocurrency.toLowerCase()]?.[priority] || 0.005;
  }

  private getCoingeckoId(symbol: string): string {
    const mapping: Record<string, string> = {
      'BTC': 'bitcoin',
      'ETH': 'ethereum',
      'USDT': 'tether',
      'USDC': 'usd-coin',
      'LTC': 'litecoin'
    };
    return mapping[symbol.toUpperCase()] || symbol.toLowerCase();
  }
}

// Create singleton instance
export const cryptoService = new CryptoService({
  baseUrl: 'https://api.coingecko.com/api/v3'
});

export type { CryptoPrice, WalletGenerationResult };