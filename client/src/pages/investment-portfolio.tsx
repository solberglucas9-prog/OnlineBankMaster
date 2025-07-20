import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, TrendingDown, DollarSign, PieChart, BarChart3, Target } from "lucide-react";

interface Portfolio {
  totalValue: number;
  totalGain: number;
  totalGainPercent: number;
  dayChange: number;
  dayChangePercent: number;
  holdings: Array<{
    id: string;
    symbol: string;
    name: string;
    shares: number;
    currentPrice: number;
    totalValue: number;
    gain: number;
    gainPercent: number;
    allocation: number;
  }>;
  assetAllocation: Array<{
    category: string;
    value: number;
    percentage: number;
    color: string;
  }>;
  performance: Array<{
    date: string;
    value: number;
  }>;
}

const mockPortfolio: Portfolio = {
  totalValue: 125750.45,
  totalGain: 8750.45,
  totalGainPercent: 7.48,
  dayChange: 1250.23,
  dayChangePercent: 1.01,
  holdings: [
    {
      id: "1",
      symbol: "AAPL",
      name: "Apple Inc.",
      shares: 50,
      currentPrice: 175.32,
      totalValue: 8766.00,
      gain: 1266.00,
      gainPercent: 16.88,
      allocation: 6.97
    },
    {
      id: "2", 
      symbol: "GOOGL",
      name: "Alphabet Inc.",
      shares: 25,
      currentPrice: 142.56,
      totalValue: 3564.00,
      gain: 564.00,
      gainPercent: 18.80,
      allocation: 2.83
    },
    {
      id: "3",
      symbol: "MSFT",
      name: "Microsoft Corporation", 
      shares: 40,
      currentPrice: 378.85,
      totalValue: 15154.00,
      gain: 2154.00,
      gainPercent: 16.57,
      allocation: 12.05
    },
    {
      id: "4",
      symbol: "TSLA",
      name: "Tesla Inc.",
      shares: 30,
      currentPrice: 245.67,
      totalValue: 7370.10,
      gain: -629.90,
      gainPercent: -7.88,
      allocation: 5.86
    }
  ],
  assetAllocation: [
    { category: "Technology", value: 45650.25, percentage: 36.3, color: "#3B82F6" },
    { category: "Healthcare", value: 28425.15, percentage: 22.6, color: "#10B981" },
    { category: "Finance", value: 22350.80, percentage: 17.8, color: "#F59E0B" },
    { category: "Energy", value: 18920.45, percentage: 15.0, color: "#EF4444" },
    { category: "Real Estate", value: 10403.80, percentage: 8.3, color: "#8B5CF6" }
  ],
  performance: [
    { date: "2024-01-01", value: 117000 },
    { date: "2024-02-01", value: 119500 },
    { date: "2024-03-01", value: 118200 },
    { date: "2024-04-01", value: 121800 },
    { date: "2024-05-01", value: 123400 },
    { date: "2024-06-01", value: 125750 }
  ]
};

export default function InvestmentPortfolio() {
  const [selectedTab, setSelectedTab] = useState("overview");

  const { data: portfolio = mockPortfolio, isLoading } = useQuery<Portfolio>({
    queryKey: ["/api/investments/portfolio"],
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading investment portfolio...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Investment Portfolio</h1>
        <p className="text-gray-600">Track your investments and analyze performance</p>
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
              ${portfolio.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <div className={`flex items-center text-sm ${portfolio.dayChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {portfolio.dayChange >= 0 ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
              ${Math.abs(portfolio.dayChange).toLocaleString('en-US', { minimumFractionDigits: 2 })} ({portfolio.dayChangePercent >= 0 ? '+' : ''}{portfolio.dayChangePercent}%) today
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-lg">
              <TrendingUp className="h-5 w-5 mr-2" />
              Total Gain/Loss
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${portfolio.totalGain >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {portfolio.totalGain >= 0 ? '+' : ''}${portfolio.totalGain.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <div className={`text-sm ${portfolio.totalGainPercent >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {portfolio.totalGainPercent >= 0 ? '+' : ''}{portfolio.totalGainPercent}% all time
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-lg">
              <PieChart className="h-5 w-5 mr-2" />
              Diversification
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {portfolio.assetAllocation.length}
            </div>
            <div className="text-sm text-gray-600">Asset categories</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-lg">
              <Target className="h-5 w-5 mr-2" />
              Holdings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {portfolio.holdings.length}
            </div>
            <div className="text-sm text-gray-600">Individual positions</div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Portfolio */}
      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="holdings">Holdings</TabsTrigger>
          <TabsTrigger value="allocation">Asset Allocation</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Portfolio Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                <BarChart3 className="h-12 w-12 text-gray-400" />
                <span className="ml-2 text-gray-600">Interactive chart would be displayed here</span>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Top Performers</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {portfolio.holdings
                    .filter(holding => holding.gainPercent > 0)
                    .sort((a, b) => b.gainPercent - a.gainPercent)
                    .slice(0, 3)
                    .map((holding) => (
                      <div key={holding.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{holding.symbol}</p>
                          <p className="text-sm text-gray-600">{holding.name}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-green-600 font-semibold">+{holding.gainPercent}%</p>
                          <p className="text-sm text-gray-600">+${holding.gain.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Watchlist</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {['NVDA', 'AMD', 'AMZN'].map((symbol) => (
                    <div key={symbol} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{symbol}</p>
                        <p className="text-sm text-gray-600">Not owned</p>
                      </div>
                      <Button size="sm" variant="outline">
                        Add to Portfolio
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="holdings" className="space-y-4">
          {portfolio.holdings.map((holding) => (
            <Card key={holding.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg">{holding.symbol}</h3>
                    <p className="text-gray-600">{holding.name}</p>
                  </div>
                  <Badge variant={holding.gain >= 0 ? "default" : "destructive"}>
                    {holding.gain >= 0 ? '+' : ''}{holding.gainPercent}%
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Shares</p>
                    <p className="font-semibold">{holding.shares}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Current Price</p>
                    <p className="font-semibold">${holding.currentPrice}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Value</p>
                    <p className="font-semibold">${holding.totalValue.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Gain/Loss</p>
                    <p className={`font-semibold ${holding.gain >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {holding.gain >= 0 ? '+' : ''}${holding.gain.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Portfolio Allocation</span>
                    <span>{holding.allocation}%</span>
                  </div>
                  <Progress value={holding.allocation} className="h-2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="allocation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Asset Allocation</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {portfolio.assetAllocation.map((allocation) => (
                  <div key={allocation.category} className="space-y-2">
                    <div className="flex justify-between">
                      <span className="font-medium">{allocation.category}</span>
                      <span className="text-gray-600">
                        ${allocation.value.toLocaleString()} ({allocation.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="h-3 rounded-full"
                        style={{
                          width: `${allocation.percentage}%`,
                          backgroundColor: allocation.color
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Rebalancing Recommendations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="p-3 bg-blue-50 border-l-4 border-blue-400">
                  <p className="text-sm text-blue-800">
                    Consider reducing Technology allocation (currently 36.3%, target: 30%)
                  </p>
                </div>
                <div className="p-3 bg-green-50 border-l-4 border-green-400">
                  <p className="text-sm text-green-800">
                    Healthcare allocation is well balanced (22.6%, target: 20-25%)
                  </p>
                </div>
                <div className="p-3 bg-yellow-50 border-l-4 border-yellow-400">
                  <p className="text-sm text-yellow-800">
                    Consider increasing International exposure (currently 0%, target: 10-15%)
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}