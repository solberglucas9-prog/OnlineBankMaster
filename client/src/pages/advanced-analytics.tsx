import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Navigation } from "@/components/layout/navigation";
import { MobileBottomNav } from "@/components/mobile/mobile-bottom-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from "recharts";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  CreditCard, 
  PieChart as PieChartIcon,
  BarChart3,
  Calendar,
  Download,
  Filter,
  Zap,
  Target,
  AlertCircle,
  CheckCircle,
  ArrowUp,
  ArrowDown
} from "lucide-react";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

export default function AdvancedAnalytics() {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState("6m");
  const [selectedMetric, setSelectedMetric] = useState("spending");

  const { data: analyticsData } = useQuery({
    queryKey: ["/api/analytics", timeRange],
    enabled: !!user,
  });

  // Mock data - replace with real API data
  const mockData = {
    spending: {
      monthly: [
        { month: 'Jan', amount: 2400, categories: { groceries: 800, utilities: 300, entertainment: 500, transport: 400, other: 400 } },
        { month: 'Feb', amount: 2100, categories: { groceries: 750, utilities: 280, entertainment: 400, transport: 380, other: 290 } },
        { month: 'Mar', amount: 2800, categories: { groceries: 900, utilities: 320, entertainment: 600, transport: 450, other: 530 } },
        { month: 'Apr', amount: 2200, categories: { groceries: 770, utilities: 290, entertainment: 450, transport: 400, other: 290 } },
        { month: 'May', amount: 2600, categories: { groceries: 850, utilities: 310, entertainment: 550, transport: 420, other: 470 } },
        { month: 'Jun', amount: 2300, categories: { groceries: 800, utilities: 300, entertainment: 480, transport: 390, other: 330 } },
      ],
      categories: [
        { name: 'Groceries', value: 4870, color: COLORS[0] },
        { name: 'Utilities', value: 1800, color: COLORS[1] },
        { name: 'Entertainment', value: 2980, color: COLORS[2] },
        { name: 'Transport', value: 2440, color: COLORS[3] },
        { name: 'Other', value: 2310, color: COLORS[4] },
      ]
    },
    income: {
      monthly: [
        { month: 'Jan', salary: 5000, investments: 200, other: 100 },
        { month: 'Feb', salary: 5000, investments: 180, other: 50 },
        { month: 'Mar', salary: 5000, investments: 350, other: 200 },
        { month: 'Apr', salary: 5000, investments: 220, other: 80 },
        { month: 'May', salary: 5000, investments: 290, other: 150 },
        { month: 'Jun', salary: 5000, investments: 240, other: 90 },
      ]
    },
    creditScore: {
      current: 742,
      trend: [
        { month: 'Jan', score: 720 },
        { month: 'Feb', score: 725 },
        { month: 'Mar', score: 730 },
        { month: 'Apr', score: 735 },
        { month: 'May', score: 738 },
        { month: 'Jun', score: 742 },
      ]
    },
    insights: [
      { type: 'warning', title: 'High Entertainment Spending', description: 'You spent 23% more on entertainment this month', impact: -120 },
      { type: 'success', title: 'Savings Goal Progress', description: 'You\'re on track to meet your savings goal', impact: 350 },
      { type: 'info', title: 'Investment Performance', description: 'Your portfolio gained 4.2% this quarter', impact: 850 },
      { type: 'warning', title: 'Credit Utilization', description: 'Your credit utilization is at 35%', impact: -25 },
    ],
    netWorth: {
      current: 45750,
      change: 2340,
      changePercent: 5.4,
      breakdown: [
        { category: 'Cash & Savings', amount: 15200, change: 800 },
        { category: 'Investments', amount: 22500, change: 1200 },
        { category: 'Real Estate', amount: 8050, change: 340 },
        { category: 'Debts', amount: -5000, change: -200 },
      ]
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 750) return "text-green-600";
    if (score >= 650) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 750) return "Excellent";
    if (score >= 700) return "Good";
    if (score >= 650) return "Fair";
    return "Poor";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Advanced Analytics</h1>
            <p className="text-gray-600 mt-1">Comprehensive financial insights and reporting</p>
          </div>
          <div className="flex space-x-2 mt-4 sm:mt-0">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1m">1 Month</SelectItem>
                <SelectItem value="3m">3 Months</SelectItem>
                <SelectItem value="6m">6 Months</SelectItem>
                <SelectItem value="1y">1 Year</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="flex items-center space-x-2">
              <Download className="h-4 w-4" />
              <span>Export</span>
            </Button>
          </div>
        </div>

        {/* Key Metrics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Net Worth</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${mockData.netWorth.current.toLocaleString()}
                  </p>
                  <div className="flex items-center mt-1">
                    {mockData.netWorth.change > 0 ? (
                      <ArrowUp className="h-4 w-4 text-green-500 mr-1" />
                    ) : (
                      <ArrowDown className="h-4 w-4 text-red-500 mr-1" />
                    )}
                    <span className={`text-sm ${mockData.netWorth.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {mockData.netWorth.changePercent}% ({mockData.netWorth.change > 0 ? '+' : ''}${mockData.netWorth.change})
                    </span>
                  </div>
                </div>
                <DollarSign className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Credit Score</p>
                  <p className={`text-2xl font-bold ${getScoreColor(mockData.creditScore.current)}`}>
                    {mockData.creditScore.current}
                  </p>
                  <p className="text-sm text-gray-500">{getScoreLabel(mockData.creditScore.current)}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Monthly Spending</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${mockData.spending.monthly[mockData.spending.monthly.length - 1]?.amount.toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-500">This month</p>
                </div>
                <CreditCard className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Investment Return</p>
                  <p className="text-2xl font-bold text-green-600">+4.2%</p>
                  <p className="text-sm text-gray-500">This quarter</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={selectedMetric} onValueChange={setSelectedMetric} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="spending">Spending Analysis</TabsTrigger>
            <TabsTrigger value="income">Income Tracking</TabsTrigger>
            <TabsTrigger value="credit">Credit Analysis</TabsTrigger>
            <TabsTrigger value="insights">AI Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="spending" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Monthly Spending Trend */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5" />
                    <span>Monthly Spending Trend</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={mockData.spending.monthly}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`$${value}`, 'Amount']} />
                      <Area 
                        type="monotone" 
                        dataKey="amount" 
                        stroke="#3B82F6" 
                        fill="#3B82F6" 
                        fillOpacity={0.1}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Category Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <PieChartIcon className="h-5 w-5" />
                    <span>Spending by Category</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={mockData.spending.categories}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={120}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {mockData.spending.categories.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`$${value}`, '']} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="mt-4 space-y-2">
                    {mockData.spending.categories.map((category, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: category.color }}
                          />
                          <span className="text-sm text-gray-600">{category.name}</span>
                        </div>
                        <span className="text-sm font-medium">${category.value}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="income" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Income Sources Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={mockData.income.monthly}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="salary" stackId="a" fill="#3B82F6" name="Salary" />
                    <Bar dataKey="investments" stackId="a" fill="#10B981" name="Investments" />
                    <Bar dataKey="other" stackId="a" fill="#F59E0B" name="Other" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="credit" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Credit Score Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={mockData.creditScore.trend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis domain={[650, 800]} />
                      <Tooltip />
                      <Line 
                        type="monotone" 
                        dataKey="score" 
                        stroke="#10B981" 
                        strokeWidth={3}
                        dot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Credit Health Score</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className={`text-4xl font-bold ${getScoreColor(mockData.creditScore.current)}`}>
                      {mockData.creditScore.current}
                    </div>
                    <div className="text-lg text-gray-600">{getScoreLabel(mockData.creditScore.current)}</div>
                  </div>
                  <Progress value={(mockData.creditScore.current - 300) / 5.5} className="h-4" />
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>Payment History</span>
                      <span className="text-green-600">Excellent</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Credit Utilization</span>
                      <span className="text-yellow-600">Fair (35%)</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Credit Age</span>
                      <span className="text-green-600">Good</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Credit Mix</span>
                      <span className="text-green-600">Excellent</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="insights" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* AI Insights */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Zap className="h-5 w-5 text-yellow-500" />
                    <span>AI-Powered Insights</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {mockData.insights.map((insight, index) => (
                    <div key={index} className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50">
                      {insight.type === 'warning' && (
                        <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5" />
                      )}
                      {insight.type === 'success' && (
                        <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                      )}
                      {insight.type === 'info' && (
                        <Target className="h-5 w-5 text-blue-500 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{insight.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">{insight.description}</p>
                        {insight.impact !== 0 && (
                          <div className={`text-sm mt-2 ${insight.impact > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            Impact: {insight.impact > 0 ? '+' : ''}${insight.impact}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Net Worth Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle>Net Worth Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {mockData.netWorth.breakdown.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                      <div>
                        <p className="font-medium text-gray-900">{item.category}</p>
                        <p className={`text-sm ${item.change > 0 ? 'text-green-600' : item.change < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                          {item.change > 0 ? '+' : ''}${item.change} this month
                        </p>
                      </div>
                      <div className={`text-lg font-bold ${item.amount < 0 ? 'text-red-600' : 'text-gray-900'}`}>
                        ${Math.abs(item.amount).toLocaleString()}
                      </div>
                    </div>
                  ))}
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