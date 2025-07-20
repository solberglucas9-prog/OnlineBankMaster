import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, DollarSign, Bitcoin, Eye, EyeOff, Activity } from "lucide-react";

interface CryptoHolding {
  id: string;
  symbol: string;
  name: string;
  balance: number;
  currentPrice: number;
  value: number;
  change24h: number;
  change24hPercent: number;
  allocation: number;
  avgBuyPrice: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
}

interface MarketInsight {
  id: string;
  type: 'bullish' | 'bearish' | 'neutral';
  asset: string;
  title: string;
  description: string;
  confidence: number;
  timeframe: string;
}

interface CryptoPortfolio {
  totalValue: number;
  totalChange24h: number;
  totalChange24hPercent: number;
  totalGainLoss: number;
  totalGainLossPercent: number;
  holdings: CryptoHolding[];
  marketInsights: MarketInsight[];
  recentTransactions: Array<{
    id: string;
    type: 'buy' | 'sell';
    asset: string;
    amount: number;
    price: number;
    total: number;
    timestamp: string;
  }>;
}

const mockCryptoPortfolio: CryptoPortfolio = {
  totalValue: 15750.32,
  totalChange24h: 523.15,
  totalChange24hPercent: 3.43,
  totalGainLoss: 2150.32,
  totalGainLossPercent: 15.81,
  holdings: [
    {
      id: "1",
      symbol: "BTC",
      name: "Bitcoin",
      balance: 0.35,
      currentPrice: 43250.75,
      value: 15137.76,
      change24h: 1125.23,
      change24hPercent: 8.02,
      allocation: 96.1,
      avgBuyPrice: 38500.00,
      totalGainLoss: 1662.76,
      totalGainLossPercent: 12.36
    },
    {
      id: "2", 
      symbol: "ETH",
      name: "Ethereum",
      balance: 0.24,
      currentPrice: 2550.45,
      value: 612.11,
      change24h: -35.12,
      change24hPercent: -5.42,
      allocation: 3.9,
      avgBuyPrice: 2200.00,
      totalGainLoss: 84.11,
      totalGainLossPercent: 15.93
    }
  ],
  marketInsights: [
    {
      id: "1",
      type: "bullish",
      asset: "BTC", 
      title: "Bitcoin Technical Breakout",
      description: "BTC has broken above key resistance level at $42,000, indicating potential continued upward momentum.",
      confidence: 78,
      timeframe: "Short-term (1-7 days)"
    },
    {
      id: "2",
      type: "neutral",
      asset: "ETH",
      title: "Ethereum Consolidation Phase", 
      description: "ETH is consolidating around $2,500 level. Watch for volume increase to signal next directional move.",
      confidence: 65,
      timeframe: "Medium-term (1-4 weeks)"
    },
    {
      id: "3",
      type: "bullish",
      asset: "MARKET",
      title: "Crypto Market Sentiment Improving",
      description: "Overall crypto market sentiment has improved with institutional adoption news and regulatory clarity.",
      confidence: 82,
      timeframe: "Long-term (1-6 months)"
    }
  ],
  recentTransactions: [
    {
      id: "1",
      type: "buy",
      asset: "BTC",
      amount: 0.05,
      price: 42800.00,
      total: 2140.00,
      timestamp: "2024-07-20T10:30:00Z"
    },
    {
      id: "2", 
      type: "sell",
      asset: "ETH",
      amount: 0.1,
      price: 2600.00,
      total: 260.00,
      timestamp: "2024-07-19T15:45:00Z"
    }
  ]
};

export default function CryptoPortfolio() {
  const [hideBalances, setHideBalances] = useState(false);
  const [selectedTab, setSelectedTab] = useState("overview");

  const { data: portfolio = mockCryptoPortfolio, isLoading } = useQuery<CryptoPortfolio>({
    queryKey: ["/api/crypto/portfolio"],
  });

  const formatCurrency = (amount: number) => {
    if (hideBalances) return "****";
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatCrypto = (amount: number, decimals = 8) => {
    if (hideBalances) return "****";
    return amount.toFixed(decimals);
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'bullish': return "bg-green-100 text-green-800 border-green-200";
      case 'bearish': return "bg-red-100 text-red-800 border-red-200";
      case 'neutral': return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading crypto portfolio...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Crypto Portfolio</h1>
          <p className="text-gray-600">Interactive crypto portfolio with real-time market insights</p>
        </div>
        <Button
          variant="outline"
          onClick={() => setHideBalances(!hideBalances)}
          className="flex items-center space-x-2"
        >
          {hideBalances ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          <span>{hideBalances ? 'Show' : 'Hide'} Balances</span>
        </Button>
      </div>

      {/* Portfolio Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-lg">
              <DollarSign className="h-5 w-5 mr-2" />
              Total Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {formatCurrency(portfolio.totalValue)}
            </div>
            <div className={`flex items-center text-sm ${portfolio.totalChange24h >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {portfolio.totalChange24h >= 0 ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
              {!hideBalances && (
                <>
                  {portfolio.totalChange24h >= 0 ? '+' : ''}${Math.abs(portfolio.totalChange24h).toFixed(2)} ({portfolio.totalChange24hPercent >= 0 ? '+' : ''}{portfolio.totalChange24hPercent}%) today
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-lg">
              <TrendingUp className="h-5 w-5 mr-2" />
              Total P&L
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${portfolio.totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {!hideBalances && (
                <>
                  {portfolio.totalGainLoss >= 0 ? '+' : ''}${portfolio.totalGainLoss.toFixed(2)}
                </>
              )}
              {hideBalances && "****"}
            </div>
            <div className={`text-sm ${portfolio.totalGainLossPercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {!hideBalances && (
                <>
                  {portfolio.totalGainLossPercent >= 0 ? '+' : ''}{portfolio.totalGainLossPercent}% all time
                </>
              )}
              {hideBalances && "****"}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-lg">
              <Bitcoin className="h-5 w-5 mr-2" />
              Holdings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {portfolio.holdings.length}
            </div>
            <div className="text-sm text-gray-600">Active positions</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-lg">
              <Activity className="h-5 w-5 mr-2" />
              Market Insights
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {portfolio.marketInsights.length}
            </div>
            <div className="text-sm text-gray-600">Active signals</div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Portfolio */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="insights">Market Insights</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="space-y-4">
            {portfolio.holdings.map((holding) => (
              <Card key={holding.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-sm">{holding.symbol}</span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg">{holding.name}</h3>
                        <p className="text-gray-600">{holding.symbol}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={holding.change24hPercent >= 0 ? "default" : "destructive"}>
                        {holding.change24hPercent >= 0 ? '+' : ''}{holding.change24hPercent}%
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-600">Balance</p>
                      <p className="font-semibold">{formatCrypto(holding.balance)} {holding.symbol}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Current Price</p>
                      <p className="font-semibold">{formatCurrency(holding.currentPrice)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Value</p>
                      <p className="font-semibold">{formatCurrency(holding.value)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">24h Change</p>
                      <p className={`font-semibold ${holding.change24h >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {!hideBalances && (
                          <>
                            {holding.change24h >= 0 ? '+' : ''}${holding.change24h.toFixed(2)}
                          </>
                        )}
                        {hideBalances && "****"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Portfolio Allocation</span>
                      <span>{holding.allocation}%</span>
                    </div>
                    <Progress value={holding.allocation} className="h-2" />
                  </div>

                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Avg Buy Price</p>
                        <p className="font-semibold">{formatCurrency(holding.avgBuyPrice)}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Total P&L</p>
                        <p className={`font-semibold ${holding.totalGainLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {!hideBalances && (
                            <>
                              {holding.totalGainLoss >= 0 ? '+' : ''}${holding.totalGainLoss.toFixed(2)} ({holding.totalGainLossPercent >= 0 ? '+' : ''}{holding.totalGainLossPercent}%)
                            </>
                          )}
                          {hideBalances && "****"}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          {portfolio.marketInsights.map((insight) => (
            <Card key={insight.id} className={`border-l-4 ${getInsightColor(insight.type)}`}>
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{insight.title}</h3>
                    <p className="text-sm text-gray-600">{insight.asset} • {insight.timeframe}</p>
                  </div>
                  <div className="text-right">
                    <Badge className={getInsightColor(insight.type)}>
                      {insight.type.toUpperCase()}
                    </Badge>
                    <p className="text-sm text-gray-600 mt-1">
                      {insight.confidence}% confidence
                    </p>
                  </div>
                </div>
                <p className="text-gray-700">{insight.description}</p>
                <div className="mt-3">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Confidence Level</span>
                    <span>{insight.confidence}%</span>
                  </div>
                  <Progress value={insight.confidence} className="h-2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          {portfolio.recentTransactions.map((transaction) => (
            <Card key={transaction.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      transaction.type === 'buy' ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      {transaction.type === 'buy' ? (
                        <TrendingUp className="h-5 w-5 text-green-600" />
                      ) : (
                        <TrendingDown className="h-5 w-5 text-red-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold">
                        {transaction.type.charAt(0).toUpperCase() + transaction.type.slice(1)} {transaction.asset}
                      </p>
                      <p className="text-sm text-gray-600">
                        {new Date(transaction.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {!hideBalances && `${formatCrypto(transaction.amount, 6)} ${transaction.asset}`}
                      {hideBalances && "****"}
                    </p>
                    <p className="text-sm text-gray-600">
                      {!hideBalances && `@ ${formatCurrency(transaction.price)}`}
                      {hideBalances && "****"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>
      </Tabs>
    </div>
  );
}