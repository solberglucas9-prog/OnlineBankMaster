import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PieChart, BarChart3, TrendingUp, TrendingDown, AlertCircle, Target, DollarSign, Calendar, Lightbulb, Zap } from "lucide-react";

interface BudgetCategory {
  id: string;
  name: string;
  budgeted: number;
  spent: number;
  remaining: number;
  color: string;
  trend: 'up' | 'down' | 'stable';
  smartSuggestion?: string;
}

interface SmartInsight {
  id: string;
  type: 'warning' | 'opportunity' | 'achievement';
  title: string;
  description: string;
  action?: string;
  potential_savings?: number;
}

export default function SmartBudgeting() {
  const [selectedPeriod, setSelectedPeriod] = useState('monthly');
  const [budgetCategories, setBudgetCategories] = useState<BudgetCategory[]>([
    {
      id: '1',
      name: 'Housing',
      budgeted: 2000,
      spent: 1950,
      remaining: 50,
      color: 'bg-blue-500',
      trend: 'stable',
    },
    {
      id: '2',
      name: 'Food & Dining',
      budgeted: 800,
      spent: 920,
      remaining: -120,
      color: 'bg-red-500',
      trend: 'up',
      smartSuggestion: 'Try meal planning to reduce dining out expenses'
    },
    {
      id: '3',
      name: 'Transportation',
      budgeted: 400,
      spent: 280,
      remaining: 120,
      color: 'bg-green-500',
      trend: 'down',
    },
    {
      id: '4',
      name: 'Entertainment',
      budgeted: 300,
      spent: 380,
      remaining: -80,
      color: 'bg-purple-500',
      trend: 'up',
      smartSuggestion: 'Consider free entertainment options this weekend'
    },
    {
      id: '5',
      name: 'Shopping',
      budgeted: 500,
      spent: 420,
      remaining: 80,
      color: 'bg-yellow-500',
      trend: 'down',
    },
    {
      id: '6',
      name: 'Utilities',
      budgeted: 250,
      spent: 235,
      remaining: 15,
      color: 'bg-indigo-500',
      trend: 'stable',
    },
  ]);

  const smartInsights: SmartInsight[] = [
    {
      id: '1',
      type: 'warning',
      title: 'Food Budget Exceeded',
      description: 'You\'ve spent $120 more than budgeted on food this month.',
      action: 'Set up spending alerts for dining category',
      potential_savings: 120
    },
    {
      id: '2',
      type: 'opportunity',
      title: 'Transportation Savings',
      description: 'You\'re under budget by $120 in transportation. Consider investing this surplus.',
      potential_savings: 120
    },
    {
      id: '3',
      type: 'achievement',
      title: 'Great Shopping Discipline',
      description: 'You\'ve stayed $80 under your shopping budget. Well done!',
    },
    {
      id: '4',
      type: 'opportunity',
      title: 'Subscription Optimization',
      description: 'AI detected 3 unused subscriptions. Cancel them to save $47/month.',
      action: 'Review subscription list',
      potential_savings: 564
    }
  ];

  const totalBudgeted = budgetCategories.reduce((sum, cat) => sum + cat.budgeted, 0);
  const totalSpent = budgetCategories.reduce((sum, cat) => sum + cat.spent, 0);
  const totalRemaining = totalBudgeted - totalSpent;

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'warning': return <AlertCircle className="h-4 w-4 text-red-600" />;
      case 'opportunity': return <Lightbulb className="h-4 w-4 text-yellow-600" />;
      case 'achievement': return <Target className="h-4 w-4 text-green-600" />;
      default: return <DollarSign className="h-4 w-4" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'warning': return 'border-red-200 bg-red-50';
      case 'opportunity': return 'border-yellow-200 bg-yellow-50';
      case 'achievement': return 'border-green-200 bg-green-50';
      default: return 'border-gray-200 bg-gray-50';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-red-500" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-green-500" />;
      default: return <div className="h-4 w-4 bg-gray-400 rounded-full" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <PieChart className="mr-3 h-8 w-8 text-blue-600" />
                Smart Budgeting
              </h1>
              <p className="text-gray-600 mt-2">AI-powered budget management and spending insights</p>
            </div>
            <div className="flex items-center space-x-3">
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline">
                <Calendar className="mr-2 h-4 w-4" />
                Set Budget
              </Button>
            </div>
          </div>
        </div>

        {/* Budget Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Total Budgeted</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                ${totalBudgeted.toLocaleString()}
              </div>
              <p className="text-sm text-gray-600">This {selectedPeriod}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Total Spent</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">
                ${totalSpent.toLocaleString()}
              </div>
              <p className="text-sm text-gray-600">
                {((totalSpent / totalBudgeted) * 100).toFixed(1)}% of budget
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Remaining</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${totalRemaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${Math.abs(totalRemaining).toLocaleString()}
              </div>
              <p className="text-sm text-gray-600">
                {totalRemaining >= 0 ? 'Under budget' : 'Over budget'}
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="insights">AI Insights</TabsTrigger>
            <TabsTrigger value="goals">Goals</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Spending Progress */}
              <Card>
                <CardHeader>
                  <CardTitle>Spending Progress</CardTitle>
                  <CardDescription>How much you've spent in each category</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {budgetCategories.map((category) => {
                    const percentage = (category.spent / category.budgeted) * 100;
                    return (
                      <div key={category.id} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="font-medium">{category.name}</span>
                          <span className="text-sm text-gray-600">
                            ${category.spent} / ${category.budgeted}
                          </span>
                        </div>
                        <Progress 
                          value={Math.min(percentage, 100)} 
                          className={`h-2 ${percentage > 100 ? '[&>.bg-primary]:bg-red-500' : ''}`}
                        />
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>{percentage.toFixed(1)}% used</span>
                          <span className={category.remaining >= 0 ? 'text-green-600' : 'text-red-600'}>
                            ${Math.abs(category.remaining)} {category.remaining >= 0 ? 'left' : 'over'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              {/* Smart Suggestions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Zap className="mr-2 h-5 w-5 text-yellow-500" />
                    Smart Suggestions
                  </CardTitle>
                  <CardDescription>AI-powered recommendations to improve your budget</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {budgetCategories
                    .filter(cat => cat.smartSuggestion)
                    .map((category) => (
                      <div key={category.id} className="p-3 border rounded-lg bg-yellow-50 border-yellow-200">
                        <div className="flex items-start space-x-2">
                          <Lightbulb className="h-4 w-4 text-yellow-600 mt-0.5" />
                          <div>
                            <p className="font-medium text-sm">{category.name}</p>
                            <p className="text-sm text-gray-600">{category.smartSuggestion}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  
                  <div className="p-3 border rounded-lg bg-blue-50 border-blue-200">
                    <div className="flex items-start space-x-2">
                      <Target className="h-4 w-4 text-blue-600 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">Savings Opportunity</p>
                        <p className="text-sm text-gray-600">
                          Redirect $200 from overspent categories to your emergency fund
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="categories">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {budgetCategories.map((category) => (
                <Card key={category.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-center">
                      <CardTitle className="text-lg">{category.name}</CardTitle>
                      {getTrendIcon(category.trend)}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Budgeted</span>
                        <span className="font-medium">${category.budgeted}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Spent</span>
                        <span className="font-medium">${category.spent}</span>
                      </div>
                      <div className="flex justify-between text-sm font-medium">
                        <span>Remaining</span>
                        <span className={category.remaining >= 0 ? 'text-green-600' : 'text-red-600'}>
                          ${Math.abs(category.remaining)}
                        </span>
                      </div>
                    </div>
                    
                    <Progress 
                      value={(category.spent / category.budgeted) * 100} 
                      className="h-3"
                    />
                    
                    <div className="flex justify-between items-center">
                      <Badge variant={category.remaining >= 0 ? "secondary" : "destructive"}>
                        {category.remaining >= 0 ? 'On Track' : 'Over Budget'}
                      </Badge>
                      <Button size="sm" variant="outline">
                        Adjust
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="insights">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {smartInsights.map((insight) => (
                <Card key={insight.id} className={`border-l-4 ${getInsightColor(insight.type)}`}>
                  <CardHeader>
                    <div className="flex items-start space-x-3">
                      {getInsightIcon(insight.type)}
                      <div className="flex-1">
                        <CardTitle className="text-lg">{insight.title}</CardTitle>
                        {insight.potential_savings && (
                          <Badge variant="secondary" className="mt-2">
                            ${insight.potential_savings} potential savings
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">{insight.description}</p>
                    {insight.action && (
                      <Button size="sm" className="w-full">
                        {insight.action}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="goals">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Savings Goal</CardTitle>
                  <CardDescription>Target: $1,000 per month</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-2xl font-bold text-green-600">$847</div>
                    <Progress value={84.7} className="h-3" />
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>84.7% complete</span>
                      <span>$153 remaining</span>
                    </div>
                    <Button className="w-full">
                      Add to Savings
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Debt Reduction Goal</CardTitle>
                  <CardDescription>Target: Pay off $5,000 credit card debt</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-2xl font-bold text-blue-600">$3,200</div>
                    <Progress value={64} className="h-3" />
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>64% complete</span>
                      <span>$1,800 remaining</span>
                    </div>
                    <Button className="w-full" variant="outline">
                      Make Payment
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Budget Optimization Tips</CardTitle>
                  <CardDescription>Personalized recommendations based on your spending patterns</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">Zero-Based Budgeting</h4>
                      <p className="text-sm text-gray-600">
                        Assign every dollar a purpose. This method could save you an additional $200/month.
                      </p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">50/30/20 Rule</h4>
                      <p className="text-sm text-gray-600">
                        Allocate 50% to needs, 30% to wants, 20% to savings. You're currently at 52/33/15.
                      </p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">Envelope Method</h4>
                      <p className="text-sm text-gray-600">
                        Set cash limits for discretionary spending. Could reduce overspending by 25%.
                      </p>
                    </div>
                    <div className="p-4 border rounded-lg">
                      <h4 className="font-medium mb-2">Automation Strategy</h4>
                      <p className="text-sm text-gray-600">
                        Automate savings and bill payments to avoid late fees and build wealth consistently.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}