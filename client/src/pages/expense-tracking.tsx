import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Receipt, TrendingUp, TrendingDown, DollarSign, Camera, FileText, Search, Filter, Download, Plus, Calendar as CalendarIcon, Tag, MapPin } from "lucide-react";

interface Expense {
  id: string;
  amount: number;
  description: string;
  category: string;
  date: Date;
  paymentMethod: string;
  location?: string;
  receipt?: boolean;
  recurring: boolean;
  tags: string[];
  notes?: string;
}

interface ExpenseCategory {
  name: string;
  color: string;
  budgeted: number;
  spent: number;
}

export default function ExpenseTracking() {
  const [activeTab, setActiveTab] = useState<'expenses' | 'categories' | 'analytics' | 'receipts'>('expenses');
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [expenses, setExpenses] = useState<Expense[]>([
    {
      id: '1',
      amount: 89.47,
      description: 'Weekly Groceries',
      category: 'Food & Dining',
      date: new Date(2024, 0, 15),
      paymentMethod: 'Credit Card',
      location: 'Whole Foods Market',
      receipt: true,
      recurring: true,
      tags: ['essentials', 'weekly'],
      notes: 'Organic produce and weekly staples'
    },
    {
      id: '2',
      amount: 45.00,
      description: 'Gas Station',
      category: 'Transportation',
      date: new Date(2024, 0, 14),
      paymentMethod: 'Debit Card',
      location: 'Shell Gas Station',
      receipt: false,
      recurring: false,
      tags: ['fuel'],
    },
    {
      id: '3',
      amount: 1200.00,
      description: 'Monthly Rent',
      category: 'Housing',
      date: new Date(2024, 0, 1),
      paymentMethod: 'Bank Transfer',
      recurring: true,
      tags: ['fixed', 'monthly'],
      notes: 'Apartment rent payment'
    },
    {
      id: '4',
      amount: 23.99,
      description: 'Netflix Subscription',
      category: 'Entertainment',
      date: new Date(2024, 0, 10),
      paymentMethod: 'Credit Card',
      recurring: true,
      tags: ['subscription', 'streaming']
    },
    {
      id: '5',
      amount: 67.82,
      description: 'Restaurant Dinner',
      category: 'Food & Dining',
      date: new Date(2024, 0, 12),
      paymentMethod: 'Credit Card',
      location: 'The Olive Garden',
      receipt: true,
      recurring: false,
      tags: ['dining out', 'social']
    }
  ]);

  const categories: ExpenseCategory[] = [
    { name: 'Food & Dining', color: 'bg-blue-500', budgeted: 800, spent: 645.29 },
    { name: 'Transportation', color: 'bg-green-500', budgeted: 400, spent: 312.45 },
    { name: 'Housing', color: 'bg-red-500', budgeted: 1500, spent: 1200.00 },
    { name: 'Entertainment', color: 'bg-purple-500', budgeted: 300, spent: 156.78 },
    { name: 'Shopping', color: 'bg-yellow-500', budgeted: 500, spent: 389.99 },
    { name: 'Healthcare', color: 'bg-pink-500', budgeted: 200, spent: 89.50 },
    { name: 'Utilities', color: 'bg-indigo-500', budgeted: 250, spent: 234.67 }
  ];

  const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const totalBudgeted = categories.reduce((sum, cat) => sum + cat.budgeted, 0);

  const filteredExpenses = expenses.filter(expense => {
    const matchesSearch = expense.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         expense.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         expense.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || expense.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const addExpense = (expenseData: Partial<Expense>) => {
    const newExpense: Expense = {
      id: Date.now().toString(),
      amount: expenseData.amount || 0,
      description: expenseData.description || '',
      category: expenseData.category || 'Other',
      date: expenseData.date || new Date(),
      paymentMethod: expenseData.paymentMethod || 'Cash',
      location: expenseData.location,
      receipt: expenseData.receipt || false,
      recurring: expenseData.recurring || false,
      tags: expenseData.tags || [],
      notes: expenseData.notes
    };
    setExpenses(prev => [newExpense, ...prev]);
  };

  const getExpensesByCategory = () => {
    return categories.map(category => {
      const categoryExpenses = expenses.filter(exp => exp.category === category.name);
      const spent = categoryExpenses.reduce((sum, exp) => sum + exp.amount, 0);
      return { ...category, spent, count: categoryExpenses.length };
    });
  };

  const getTopSpendingDays = () => {
    const dailySpending = expenses.reduce((acc, expense) => {
      const day = expense.date.toDateString();
      acc[day] = (acc[day] || 0) + expense.amount;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(dailySpending)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([date, amount]) => ({ date, amount }));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <Receipt className="mr-3 h-8 w-8 text-blue-600" />
                Expense Tracking
              </h1>
              <p className="text-gray-600 mt-2">Track, categorize, and analyze your spending patterns</p>
            </div>
            <div className="flex items-center space-x-3">
              <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="quarter">This Quarter</SelectItem>
                  <SelectItem value="year">This Year</SelectItem>
                </SelectContent>
              </Select>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Expense
              </Button>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Total Spent</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                ${totalSpent.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
              <p className="text-sm text-gray-600">This {selectedPeriod}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Budget Used</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {((totalSpent / totalBudgeted) * 100).toFixed(1)}%
              </div>
              <Progress value={(totalSpent / totalBudgeted) * 100} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{expenses.length}</div>
              <p className="text-sm text-gray-600">Total expenses recorded</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Avg. Per Day</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                ${(totalSpent / 30).toFixed(2)}
              </div>
              <p className="text-sm text-gray-600">Daily spending average</p>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="expenses">Expenses</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="receipts">Receipts</TabsTrigger>
          </TabsList>

          <TabsContent value="expenses">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Recent Expenses</CardTitle>
                  <div className="flex space-x-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        placeholder="Search expenses..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-64"
                      />
                    </div>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger className="w-48">
                        <Filter className="mr-2 h-4 w-4" />
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map(cat => (
                          <SelectItem key={cat.name} value={cat.name}>{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button variant="outline">
                      <Download className="mr-2 h-4 w-4" />
                      Export
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredExpenses.map((expense) => (
                    <div key={expense.id} className="p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Receipt className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <h4 className="font-medium">{expense.description}</h4>
                            <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                              <span className="flex items-center">
                                <Tag className="mr-1 h-3 w-3" />
                                {expense.category}
                              </span>
                              <span className="flex items-center">
                                <CalendarIcon className="mr-1 h-3 w-3" />
                                {expense.date.toLocaleDateString()}
                              </span>
                              {expense.location && (
                                <span className="flex items-center">
                                  <MapPin className="mr-1 h-3 w-3" />
                                  {expense.location}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center space-x-2 mt-2">
                              {expense.tags.map(tag => (
                                <Badge key={tag} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                              {expense.recurring && (
                                <Badge variant="outline" className="text-xs">
                                  Recurring
                                </Badge>
                              )}
                              {expense.receipt && (
                                <Badge variant="outline" className="text-xs">
                                  Receipt
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-red-600">
                            -${expense.amount.toFixed(2)}
                          </div>
                          <div className="text-sm text-gray-600">{expense.paymentMethod}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="categories">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {getExpensesByCategory().map((category) => (
                <Card key={category.name}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center">
                        <div className={`w-4 h-4 ${category.color} rounded-full mr-3`}></div>
                        {category.name}
                      </CardTitle>
                      <Badge variant="secondary">{category.count} expenses</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Spent</span>
                        <span className="font-medium">${category.spent.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Budget</span>
                        <span className="font-medium">${category.budgeted}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Remaining</span>
                        <span className={`font-medium ${
                          category.budgeted - category.spent >= 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          ${Math.abs(category.budgeted - category.spent).toFixed(2)}
                        </span>
                      </div>
                      <Progress value={(category.spent / category.budgeted) * 100} className="h-3" />
                      <div className="text-center">
                        <span className={`text-sm font-medium ${
                          (category.spent / category.budgeted) * 100 <= 100 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {((category.spent / category.budgeted) * 100).toFixed(1)}% of budget used
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Spending Trends</CardTitle>
                  <CardDescription>Your spending patterns over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <div>
                        <h4 className="font-medium">Average Daily Spending</h4>
                        <p className="text-sm text-gray-600">Last 30 days</p>
                      </div>
                      <div className="text-2xl font-bold text-blue-600">
                        ${(totalSpent / 30).toFixed(2)}
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <div>
                        <h4 className="font-medium">Highest Spending Day</h4>
                        <p className="text-sm text-gray-600">Single day maximum</p>
                      </div>
                      <div className="text-2xl font-bold text-green-600">
                        ${getTopSpendingDays()[0]?.amount.toFixed(2) || '0.00'}
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                      <div>
                        <h4 className="font-medium">Most Used Payment</h4>
                        <p className="text-sm text-gray-600">Primary payment method</p>
                      </div>
                      <div className="text-lg font-bold text-purple-600">
                        Credit Card
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Top Spending Days</CardTitle>
                  <CardDescription>Days with highest expenses</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {getTopSpendingDays().map((day, index) => (
                      <div key={day.date} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            index === 0 ? 'bg-yellow-100 text-yellow-800' :
                            index === 1 ? 'bg-gray-100 text-gray-800' :
                            index === 2 ? 'bg-orange-100 text-orange-800' :
                            'bg-blue-100 text-blue-800'
                          }`}>
                            #{index + 1}
                          </div>
                          <span className="font-medium">{new Date(day.date).toLocaleDateString()}</span>
                        </div>
                        <span className="font-bold text-red-600">
                          ${day.amount.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Spending Insights</CardTitle>
                  <CardDescription>AI-powered spending analysis and recommendations</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg bg-yellow-50 border-yellow-200">
                      <div className="flex items-center space-x-2 mb-2">
                        <TrendingUp className="h-5 w-5 text-yellow-600" />
                        <h4 className="font-medium">High Food Spending</h4>
                      </div>
                      <p className="text-sm text-gray-600">
                        Your dining expenses are 23% above average. Consider meal planning to save $150/month.
                      </p>
                    </div>
                    
                    <div className="p-4 border rounded-lg bg-green-50 border-green-200">
                      <div className="flex items-center space-x-2 mb-2">
                        <TrendingDown className="h-5 w-5 text-green-600" />
                        <h4 className="font-medium">Transportation Savings</h4>
                      </div>
                      <p className="text-sm text-gray-600">
                        Great job! You're spending 18% less on transportation compared to last month.
                      </p>
                    </div>
                    
                    <div className="p-4 border rounded-lg bg-blue-50 border-blue-200">
                      <div className="flex items-center space-x-2 mb-2">
                        <Receipt className="h-5 w-5 text-blue-600" />
                        <h4 className="font-medium">Receipt Organization</h4>
                      </div>
                      <p className="text-sm text-gray-600">
                        You have receipts for 65% of your expenses. Consider digitizing more for better tracking.
                      </p>
                    </div>
                    
                    <div className="p-4 border rounded-lg bg-purple-50 border-purple-200">
                      <div className="flex items-center space-x-2 mb-2">
                        <DollarSign className="h-5 w-5 text-purple-600" />
                        <h4 className="font-medium">Budget Opportunity</h4>
                      </div>
                      <p className="text-sm text-gray-600">
                        You're under budget in 4 categories. Consider reallocating $300 to your savings goal.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="receipts">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Receipt Management</CardTitle>
                    <CardDescription>Upload, organize, and manage your expense receipts</CardDescription>
                  </div>
                  <Button>
                    <Camera className="mr-2 h-4 w-4" />
                    Scan Receipt
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {expenses.filter(exp => exp.receipt).map((expense) => (
                    <div key={expense.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                      <div className="flex items-center space-x-3 mb-3">
                        <FileText className="h-8 w-8 text-blue-600" />
                        <div>
                          <h4 className="font-medium">{expense.description}</h4>
                          <p className="text-sm text-gray-600">${expense.amount.toFixed(2)}</p>
                        </div>
                      </div>
                      <div className="text-xs text-gray-500 space-y-1">
                        <div>Date: {expense.date.toLocaleDateString()}</div>
                        <div>Category: {expense.category}</div>
                        {expense.location && <div>Location: {expense.location}</div>}
                      </div>
                      <div className="mt-3 flex space-x-2">
                        <Button size="sm" variant="outline" className="flex-1">
                          View
                        </Button>
                        <Button size="sm" variant="outline" className="flex-1">
                          Download
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}