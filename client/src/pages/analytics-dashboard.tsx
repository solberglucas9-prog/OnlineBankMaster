import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart3, TrendingUp, PieChart, DollarSign, Calendar, Target, AlertCircle } from "lucide-react";

interface AnalyticsData {
  accountOverview: {
    totalBalance: number;
    monthlyChange: number;
    monthlyChangePercent: number;
    accountsCount: number;
    activeTransactions: number;
  };
  spendingAnalysis: {
    categories: Array<{
      name: string;
      amount: number;
      percentage: number;
      change: number;
      transactions: number;
    }>;
    monthlyTrend: Array<{
      month: string;
      amount: number;
    }>;
  };
  savingsGoals: {
    totalGoals: number;
    completedGoals: number;
    totalTarget: number;
    currentSaved: number;
    monthlyContribution: number;
  };
  riskAssessment: {
    overallScore: number;
    factors: Array<{
      category: string;
      score: number;
      impact: 'low' | 'medium' | 'high';
      recommendation: string;
    }>;
  };
  insights: Array<{
    id: string;
    type: 'opportunity' | 'warning' | 'achievement' | 'recommendation';
    title: string;
    description: string;
    action?: string;
    priority: 'low' | 'medium' | 'high';
  }>;
}

const mockAnalytics: AnalyticsData = {
  accountOverview: {
    totalBalance: 47850.23,
    monthlyChange: 2340.15,
    monthlyChangePercent: 5.14,
    accountsCount: 4,
    activeTransactions: 23
  },
  spendingAnalysis: {
    categories: [
      { name: "Food & Dining", amount: 1250.45, percentage: 28.5, change: 5.2, transactions: 45 },
      { name: "Transportation", amount: 890.20, percentage: 20.3, change: -2.1, transactions: 18 },
      { name: "Entertainment", amount: 675.80, percentage: 15.4, change: 8.7, transactions: 12 },
      { name: "Shopping", amount: 560.30, percentage: 12.8, change: -5.3, transactions: 22 },
      { name: "Bills & Utilities", amount: 1015.25, percentage: 23.0, change: 1.2, transactions: 8 }
    ],
    monthlyTrend: [
      { month: "Jan", amount: 4200 },
      { month: "Feb", amount: 3850 },
      { month: "Mar", amount: 4100 },
      { month: "Apr", amount: 4400 },
      { month: "May", amount: 4350 },
      { month: "Jun", amount: 4392 }
    ]
  },
  savingsGoals: {
    totalGoals: 5,
    completedGoals: 2,
    totalTarget: 25000,
    currentSaved: 18750,
    monthlyContribution: 1250
  },
  riskAssessment: {
    overallScore: 72,
    factors: [
      {
        category: "Spending Patterns",
        score: 68,
        impact: 'medium',
        recommendation: "Monitor discretionary spending in entertainment category"
      },
      {
        category: "Savings Rate", 
        score: 85,
        impact: 'low',
        recommendation: "Excellent savings discipline, maintain current rate"
      },
      {
        category: "Debt Management",
        score: 90,
        impact: 'low',
        recommendation: "Low debt-to-income ratio, very manageable"
      },
      {
        category: "Emergency Fund",
        score: 45,
        impact: 'high',
        recommendation: "Build emergency fund to 3-6 months of expenses"
      }
    ]
  },
  insights: [
    {
      id: "1",
      type: "warning",
      title: "High Entertainment Spending",
      description: "Entertainment spending increased 8.7% this month, above your target budget.",
      action: "Review entertainment budget",
      priority: "medium"
    },
    {
      id: "2", 
      type: "opportunity",
      title: "Savings Goal Achievement",
      description: "You're on track to complete your vacation fund goal 2 months early!",
      priority: "low"
    },
    {
      id: "3",
      type: "recommendation",
      title: "Investment Opportunity",
      description: "Consider moving excess checking balance to high-yield savings or investments.",
      action: "Explore investment options",
      priority: "medium"
    },
    {
      id: "4",
      type: "achievement",
      title: "Spending Goal Met",
      description: "Congratulations! You stayed under budget in 4 out of 5 categories this month.",
      priority: "low"
    }
  ]
};

export default function AnalyticsDashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState("30d");
  const [activeTab, setActiveTab] = useState("overview");

  const { data: analytics = mockAnalytics, isLoading } = useQuery<AnalyticsData>({
    queryKey: ["/api/analytics", selectedPeriod],
  });

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'warning': return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'opportunity': return <TrendingUp className="h-5 w-5 text-green-500" />;
      case 'achievement': return <Target className="h-5 w-5 text-blue-500" />;
      case 'recommendation': return <DollarSign className="h-5 w-5 text-orange-500" />;
      default: return <BarChart3 className="h-5 w-5 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return "bg-red-100 text-red-800";
      case 'medium': return "bg-yellow-100 text-yellow-800";
      case 'low': return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading analytics dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Analytics Dashboard</h1>
          <p className="text-gray-600">Advanced analytics and financial reporting</p>
        </div>
        <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">7 Days</SelectItem>
            <SelectItem value="30d">30 Days</SelectItem>
            <SelectItem value="90d">90 Days</SelectItem>
            <SelectItem value="1y">1 Year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-lg">
              <DollarSign className="h-5 w-5 mr-2" />
              Total Balance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              ${analytics.accountOverview.totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </div>
            <div className={`flex items-center text-sm ${analytics.accountOverview.monthlyChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {analytics.accountOverview.monthlyChange >= 0 ? '+' : ''}${Math.abs(analytics.accountOverview.monthlyChange).toLocaleString('en-US', { minimumFractionDigits: 2 })} ({analytics.accountOverview.monthlyChangePercent >= 0 ? '+' : ''}{analytics.accountOverview.monthlyChangePercent}%)
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-lg">
              <Target className="h-5 w-5 mr-2" />
              Savings Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {((analytics.savingsGoals.currentSaved / analytics.savingsGoals.totalTarget) * 100).toFixed(1)}%
            </div>
            <div className="text-sm text-gray-600">
              ${analytics.savingsGoals.currentSaved.toLocaleString()} of ${analytics.savingsGoals.totalTarget.toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-lg">
              <BarChart3 className="h-5 w-5 mr-2" />
              Risk Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getRiskColor(analytics.riskAssessment.overallScore)}`}>
              {analytics.riskAssessment.overallScore}/100
            </div>
            <div className="text-sm text-gray-600">Financial health rating</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-lg">
              <Calendar className="h-5 w-5 mr-2" />
              Active Goals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">
              {analytics.savingsGoals.totalGoals - analytics.savingsGoals.completedGoals}
            </div>
            <div className="text-sm text-gray-600">
              {analytics.savingsGoals.completedGoals} completed
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="spending">Spending Analysis</TabsTrigger>
          <TabsTrigger value="risk">Risk Assessment</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Monthly Spending Trend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                  <BarChart3 className="h-12 w-12 text-gray-400" />
                  <span className="ml-2 text-gray-600">Interactive spending chart would be here</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Category Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics.spendingAnalysis.categories.slice(0, 5).map((category) => (
                    <div key={category.name} className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium">{category.name}</span>
                        <span className="text-gray-600">
                          ${category.amount.toLocaleString()} ({category.percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${category.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="spending" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Spending Analysis by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analytics.spendingAnalysis.categories.map((category) => (
                  <div key={category.name} className="border rounded-lg p-4">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-semibold">{category.name}</h3>
                      <Badge variant={category.change >= 0 ? "destructive" : "default"}>
                        {category.change >= 0 ? '+' : ''}{category.change}%
                      </Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Amount</p>
                        <p className="font-semibold">${category.amount.toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Percentage</p>
                        <p className="font-semibold">{category.percentage}%</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Transactions</p>
                        <p className="font-semibold">{category.transactions}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="risk" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Financial Risk Assessment</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <div className="flex justify-between mb-2">
                  <span className="font-medium">Overall Risk Score</span>
                  <span className={`font-bold ${getRiskColor(analytics.riskAssessment.overallScore)}`}>
                    {analytics.riskAssessment.overallScore}/100
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-600 h-3 rounded-full"
                    style={{ width: `${analytics.riskAssessment.overallScore}%` }}
                  />
                </div>
              </div>

              <div className="space-y-4">
                {analytics.riskAssessment.factors.map((factor) => (
                  <div key={factor.category} className="border rounded-lg p-4">
                    <div className="flex justify-between items-center mb-2">
                      <h3 className="font-semibold">{factor.category}</h3>
                      <div className="flex items-center space-x-2">
                        <Badge className={getPriorityColor(factor.impact)}>
                          {factor.impact.toUpperCase()}
                        </Badge>
                        <span className={`font-bold ${getRiskColor(factor.score)}`}>
                          {factor.score}/100
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">{factor.recommendation}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          {analytics.insights.map((insight) => (
            <Card key={insight.id}>
              <CardContent className="p-6">
                <div className="flex items-start space-x-3">
                  {getInsightIcon(insight.type)}
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-gray-900">{insight.title}</h3>
                      <Badge className={getPriorityColor(insight.priority)}>
                        {insight.priority.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-gray-600 mb-3">{insight.description}</p>
                    {insight.action && (
                      <Button size="sm" variant="outline">
                        {insight.action}
                      </Button>
                    )}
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