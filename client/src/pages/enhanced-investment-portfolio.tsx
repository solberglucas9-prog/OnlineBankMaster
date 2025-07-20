import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Navigation } from "@/components/layout/navigation";
import { MobileBottomNav } from "@/components/mobile/mobile-bottom-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  BarChart,
  Bar
} from "recharts";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign,
  PieChart as PieChartIcon,
  BarChart3,
  Target,
  AlertTriangle,
  CheckCircle,
  Zap,
  Eye,
  Settings,
  Download,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Activity,
  Calendar,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

interface Investment {
  id: number;
  symbol: string;
  name: string;
  shares: number;
  currentPrice: number;
  purchasePrice: number;
  value: number;
  totalReturn: number;
  totalReturnPercent: number;
  dayChange: number;
  dayChangePercent: number;
  sector: string;
  type: 'stock' | 'etf' | 'bond' | 'crypto' | 'mutual_fund';
}

interface Portfolio {
  totalValue: number;
  totalReturn: number;
  totalReturnPercent: number;
  dayChange: number;
  dayChangePercent: number;
  allocation: {
    stocks: number;
    etfs: number;
    bonds: number;
    crypto: number;
    cash: number;
  };
}

export default function EnhancedInvestmentPortfolio() {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState("1Y");
  const [selectedView, setSelectedView] = useState("overview");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Mock data - replace with real API calls
  const mockInvestments: Investment[] = [
    {
      id: 1,
      symbol: "AAPL",
      name: "Apple Inc.",
      shares: 50,
      currentPrice: 175.50,
      purchasePrice: 145.30,
      value: 8775,
      totalReturn: 1510,
      totalReturnPercent: 20.8,
      dayChange: 125.75,
      dayChangePercent: 1.45,
      sector: "Technology",
      type: "stock"
    },
    {
      id: 2,
      symbol: "GOOGL",
      name: "Alphabet Inc.",
      shares: 25,
      currentPrice: 135.20,
      purchasePrice: 120.80,
      value: 3380,
      totalReturn: 360,
      totalReturnPercent: 11.9,
      dayChange: -67.60,
      dayChangePercent: -1.96,
      sector: "Technology",
      type: "stock"
    },
    {
      id: 3,
      symbol: "VTI",
      name: "Vanguard Total Stock Market ETF",
      shares: 100,
      currentPrice: 245.80,
      purchasePrice: 220.45,
      value: 24580,
      totalReturn: 2535,
      totalReturnPercent: 11.5,
      dayChange: 245.80,
      dayChangePercent: 1.02,
      sector: "Diversified",
      type: "etf"
    },
    {
      id: 4,
      symbol: "BTC",
      name: "Bitcoin",
      shares: 0.5,
      currentPrice: 42500,
      purchasePrice: 35000,
      value: 21250,
      totalReturn: 3750,
      totalReturnPercent: 21.4,
      dayChange: 850,
      dayChangePercent: 4.17,
      sector: "Cryptocurrency",
      type: "crypto"
    }
  ];

  const mockPortfolio: Portfolio = {
    totalValue: 57985,
    totalReturn: 8155,
    totalReturnPercent: 16.4,
    dayChange: 1153.95,
    dayChangePercent: 2.03,
    allocation: {
      stocks: 45,
      etfs: 30,
      bonds: 10,
      crypto: 10,
      cash: 5
    }
  };

  const mockPerformanceData = [
    { date: '2023-07', value: 45000 },
    { date: '2023-08', value: 47200 },
    { date: '2023-09', value: 45800 },
    { date: '2023-10', value: 48500 },
    { date: '2023-11', value: 51200 },
    { date: '2023-12', value: 49800 },
    { date: '2024-01', value: 52400 },
    { date: '2024-02', value: 54100 },
    { date: '2024-03', value: 53600 },
    { date: '2024-04', value: 56200 },
    { date: '2024-05', value: 57800 },
    { date: '2024-06', value: 57985 }
  ];

  const { data: investments = mockInvestments } = useQuery({
    queryKey: ["/api/investments"],
    enabled: !!user,
    refetchInterval: autoRefresh ? 30000 : false,
  });

  const { data: portfolio = mockPortfolio } = useQuery({
    queryKey: ["/api/portfolio"],
    enabled: !!user,
    refetchInterval: autoRefresh ? 30000 : false,
  });

  const { data: performanceData = mockPerformanceData } = useQuery({
    queryKey: ["/api/portfolio/performance", timeRange],
    enabled: !!user,
  });

  const allocationData = Object.entries(portfolio.allocation).map(([key, value]) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    value,
    color: COLORS[Object.keys(portfolio.allocation).indexOf(key)]
  }));

  const sectorData = investments.reduce((acc: any[], inv) => {
    const existing = acc.find(item => item.sector === inv.sector);
    if (existing) {
      existing.value += inv.value;
    } else {
      acc.push({ sector: inv.sector, value: inv.value });
    }
    return acc;
  }, []);

  // Auto-refresh effect
  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        setLastUpdated(new Date());
      }, 30000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatPercent = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Investment Portfolio</h1>
            <p className="text-gray-600 mt-1">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          </div>
          
          <div className="flex items-center space-x-4 mt-4 sm:mt-0">
            <div className="flex items-center space-x-2">
              <RefreshCw className="h-4 w-4" />
              <span className="text-sm">Auto-refresh</span>
              <Switch
                checked={autoRefresh}
                onCheckedChange={setAutoRefresh}
              />
            </div>
            
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1M">1M</SelectItem>
                <SelectItem value="3M">3M</SelectItem>
                <SelectItem value="6M">6M</SelectItem>
                <SelectItem value="1Y">1Y</SelectItem>
                <SelectItem value="ALL">All</SelectItem>
              </SelectContent>
            </Select>
            
            <Button variant="outline" className="flex items-center space-x-2">
              <Download className="h-4 w-4" />
              <span>Export</span>
            </Button>
          </div>
        </div>

        {/* Portfolio Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Value</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(portfolio.totalValue)}
                    </p>
                    <div className="flex items-center mt-1">
                      {portfolio.dayChange >= 0 ? (
                        <ArrowUp className="h-4 w-4 text-green-500 mr-1" />
                      ) : (
                        <ArrowDown className="h-4 w-4 text-red-500 mr-1" />
                      )}
                      <span className={`text-sm ${portfolio.dayChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(Math.abs(portfolio.dayChange))} ({formatPercent(portfolio.dayChangePercent)})
                      </span>
                    </div>
                  </div>
                  <DollarSign className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Return</p>
                    <p className={`text-2xl font-bold ${portfolio.totalReturn >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(portfolio.totalReturn)}
                    </p>
                    <p className={`text-sm ${portfolio.totalReturn >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatPercent(portfolio.totalReturnPercent)}
                    </p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Holdings</p>
                    <p className="text-2xl font-bold text-gray-900">{investments.length}</p>
                    <p className="text-sm text-gray-500">Positions</p>
                  </div>
                  <Activity className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Best Performer</p>
                    <p className="text-lg font-bold text-gray-900">
                      {investments.reduce((best, inv) => 
                        inv.totalReturnPercent > (best?.totalReturnPercent || -Infinity) ? inv : best
                      )?.symbol}
                    </p>
                    <p className="text-sm text-green-600">
                      +{investments.reduce((best, inv) => 
                        inv.totalReturnPercent > (best?.totalReturnPercent || -Infinity) ? inv : best
                      )?.totalReturnPercent.toFixed(2)}%
                    </p>
                  </div>
                  <Target className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={selectedView} onValueChange={setSelectedView} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="holdings">Holdings</TabsTrigger>
            <TabsTrigger value="allocation">Allocation</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Performance Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Portfolio Performance</span>
                    <Badge variant="outline">{timeRange}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={performanceData}>
                      <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`} />
                      <Tooltip formatter={(value) => [formatCurrency(value as number), 'Portfolio Value']} />
                      <Area 
                        type="monotone" 
                        dataKey="value" 
                        stroke="#3B82F6" 
                        fillOpacity={1} 
                        fill="url(#colorValue)" 
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Asset Allocation */}
              <Card>
                <CardHeader>
                  <CardTitle>Asset Allocation</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-center mb-4">
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={allocationData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {allocationData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [`${value}%`, '']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-2">
                    {allocationData.map((item, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="text-sm text-gray-600">{item.name}</span>
                        </div>
                        <span className="text-sm font-medium">{item.value}%</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Top Performers */}
            <Card>
              <CardHeader>
                <CardTitle>Top Performers Today</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {investments
                    .sort((a, b) => b.dayChangePercent - a.dayChangePercent)
                    .slice(0, 5)
                    .map((investment) => (
                      <motion.div
                        key={investment.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-gray-50"
                        whileHover={{ scale: 1.01 }}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <span className="text-sm font-bold text-blue-600">
                              {investment.symbol.slice(0, 2)}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{investment.symbol}</p>
                            <p className="text-sm text-gray-600">{investment.name}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-gray-900">
                            {formatCurrency(investment.currentPrice)}
                          </p>
                          <div className="flex items-center">
                            {investment.dayChange >= 0 ? (
                              <ArrowUp className="h-3 w-3 text-green-500 mr-1" />
                            ) : (
                              <ArrowDown className="h-3 w-3 text-red-500 mr-1" />
                            )}
                            <span className={`text-sm ${investment.dayChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {formatPercent(investment.dayChangePercent)}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="holdings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>All Holdings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4">Symbol</th>
                        <th className="text-left py-3 px-4">Shares</th>
                        <th className="text-left py-3 px-4">Price</th>
                        <th className="text-left py-3 px-4">Value</th>
                        <th className="text-left py-3 px-4">Day Change</th>
                        <th className="text-left py-3 px-4">Total Return</th>
                      </tr>
                    </thead>
                    <tbody>
                      {investments.map((investment) => (
                        <motion.tr
                          key={investment.id}
                          className="border-b hover:bg-gray-50"
                          whileHover={{ backgroundColor: "#f9fafb" }}
                        >
                          <td className="py-3 px-4">
                            <div>
                              <p className="font-medium text-gray-900">{investment.symbol}</p>
                              <p className="text-sm text-gray-600">{investment.name}</p>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-gray-900">{investment.shares}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="text-gray-900">{formatCurrency(investment.currentPrice)}</span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-medium text-gray-900">{formatCurrency(investment.value)}</span>
                          </td>
                          <td className="py-3 px-4">
                            <div className={`flex items-center ${investment.dayChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {investment.dayChange >= 0 ? (
                                <ArrowUp className="h-3 w-3 mr-1" />
                              ) : (
                                <ArrowDown className="h-3 w-3 mr-1" />
                              )}
                              <span className="text-sm">
                                {formatCurrency(Math.abs(investment.dayChange))} ({formatPercent(investment.dayChangePercent)})
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className={`${investment.totalReturn >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              <div className="font-medium">{formatCurrency(investment.totalReturn)}</div>
                              <div className="text-sm">{formatPercent(investment.totalReturnPercent)}</div>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="allocation" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Asset Type Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={allocationData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {allocationData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Sector Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={sectorData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="sector" />
                      <YAxis tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`} />
                      <Tooltip formatter={(value) => [formatCurrency(value as number), 'Value']} />
                      <Bar dataKey="value" fill="#3B82F6" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Historical Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={(value) => [formatCurrency(value as number), 'Portfolio Value']} />
                    <Line 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#3B82F6" 
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Sharpe Ratio</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">1.24</div>
                  <p className="text-sm text-gray-600 mt-1">Risk-adjusted return measure</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Beta</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">0.92</div>
                  <p className="text-sm text-gray-600 mt-1">Portfolio volatility vs market</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Alpha</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-600">2.4%</div>
                  <p className="text-sm text-gray-600 mt-1">Excess return over benchmark</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      
      <MobileBottomNav />
    </div>
  );
}