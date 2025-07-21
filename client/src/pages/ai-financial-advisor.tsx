import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Brain, TrendingUp, TrendingDown, AlertCircle, Target, PiggyBank, CreditCard, DollarSign, BarChart3, MessageCircle, Send, Bot, User } from "lucide-react";

interface AIRecommendation {
  id: string;
  type: 'savings' | 'investment' | 'spending' | 'credit' | 'budgeting';
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  potentialSavings: number;
  confidence: number;
  actionItems: string[];
  estimatedImplementationTime: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  message: string;
  timestamp: Date;
  recommendations?: AIRecommendation[];
}

export default function AIFinancialAdvisor() {
  const [activeTab, setActiveTab] = useState<'chat' | 'recommendations' | 'insights'>('chat');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      message: "Hello! I'm your AI Financial Advisor. I can help you optimize your finances, create budgets, plan investments, and provide personalized recommendations. What would you like to discuss today?",
      timestamp: new Date(),
    }
  ]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const recommendations: AIRecommendation[] = [
    {
      id: '1',
      type: 'savings',
      title: 'Optimize Subscription Spending',
      description: 'You have 8 active subscriptions totaling $127/month. Cancel unused services to save money.',
      priority: 'high',
      potentialSavings: 840,
      confidence: 92,
      actionItems: [
        'Review Netflix and Hulu overlap',
        'Cancel unused gym membership',
        'Switch to annual billing for 15% discount'
      ],
      estimatedImplementationTime: '15 minutes'
    },
    {
      id: '2',
      type: 'investment',
      title: 'Increase 401(k) Contribution',
      description: 'You\'re not maximizing your employer match. Increase contribution by 2% to get full match.',
      priority: 'high',
      potentialSavings: 2400,
      confidence: 88,
      actionItems: [
        'Log into HR portal',
        'Increase contribution to 6%',
        'Set up automatic annual increases'
      ],
      estimatedImplementationTime: '10 minutes'
    },
    {
      id: '3',
      type: 'credit',
      title: 'Credit Card Balance Transfer',
      description: 'Transfer high-interest balances to 0% APR card to save on interest payments.',
      priority: 'medium',
      potentialSavings: 1200,
      confidence: 85,
      actionItems: [
        'Apply for balance transfer card',
        'Calculate transfer fees vs. savings',
        'Set up payment plan to pay off during promo period'
      ],
      estimatedImplementationTime: '30 minutes'
    },
    {
      id: '4',
      type: 'budgeting',
      title: 'Emergency Fund Goal',
      description: 'Build emergency fund to 6 months of expenses. Currently at 2.3 months coverage.',
      priority: 'medium',
      potentialSavings: 0,
      confidence: 95,
      actionItems: [
        'Set up automatic transfer to savings',
        'Allocate tax refund to emergency fund',
        'Reduce dining out by $200/month'
      ],
      estimatedImplementationTime: '5 minutes'
    }
  ];

  const financialInsights = {
    monthlySpendingTrend: -8.5,
    savingsRate: 18.5,
    investmentPerformance: 12.3,
    creditScore: 748,
    debtToIncomeRatio: 28,
    emergencyFundMonths: 2.3
  };

  const handleSendMessage = async () => {
    if (!currentMessage.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      message: currentMessage,
      timestamp: new Date(),
    };

    setChatMessages(prev => [...prev, userMessage]);
    setCurrentMessage('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        message: generateAIResponse(currentMessage),
        timestamp: new Date(),
      };
      setChatMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const generateAIResponse = (userMessage: string): string => {
    const message = userMessage.toLowerCase();
    
    if (message.includes('budget') || message.includes('spending')) {
      return "Based on your spending patterns, I recommend the 50/30/20 rule: 50% for needs, 30% for wants, and 20% for savings. Your current spending shows room for improvement in the dining and entertainment categories. Would you like me to create a personalized budget plan?";
    } else if (message.includes('invest') || message.includes('portfolio')) {
      return "Your investment portfolio is well-diversified with 70% stocks and 30% bonds. Given your age and risk tolerance, consider increasing your equity allocation to 80%. I also recommend adding international exposure and REITs. Would you like specific fund recommendations?";
    } else if (message.includes('debt') || message.includes('credit')) {
      return "Your debt-to-income ratio of 28% is healthy, but you can optimize by paying off high-interest credit cards first. Consider the avalanche method: pay minimums on all debts, then put extra toward the highest interest rate debt. This could save you $1,200 annually.";
    } else if (message.includes('save') || message.includes('emergency')) {
      return "Your emergency fund currently covers 2.3 months of expenses. The ideal target is 3-6 months. I recommend automatically transferring $500/month to a high-yield savings account. At this rate, you'll reach your 6-month goal in 8 months.";
    } else {
      return "That's a great question! I can help you with budgeting, investments, debt management, savings strategies, and retirement planning. I analyze your spending patterns and financial goals to provide personalized recommendations. What specific area would you like to focus on?";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'savings': return <PiggyBank className="h-4 w-4" />;
      case 'investment': return <TrendingUp className="h-4 w-4" />;
      case 'credit': return <CreditCard className="h-4 w-4" />;
      case 'budgeting': return <Target className="h-4 w-4" />;
      default: return <DollarSign className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Brain className="mr-3 h-8 w-8 text-blue-600" />
            AI Financial Advisor
          </h1>
          <p className="text-gray-600 mt-2">Get personalized financial advice powered by artificial intelligence</p>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
          <Button
            variant={activeTab === 'chat' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('chat')}
            className="flex-1"
          >
            <MessageCircle className="mr-2 h-4 w-4" />
            AI Chat
          </Button>
          <Button
            variant={activeTab === 'recommendations' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('recommendations')}
            className="flex-1"
          >
            <Target className="mr-2 h-4 w-4" />
            Recommendations
          </Button>
          <Button
            variant={activeTab === 'insights' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('insights')}
            className="flex-1"
          >
            <BarChart3 className="mr-2 h-4 w-4" />
            Insights
          </Button>
        </div>

        {/* AI Chat Tab */}
        {activeTab === 'chat' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card className="h-[600px] flex flex-col">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Bot className="mr-2 h-5 w-5 text-blue-600" />
                    Financial Assistant Chat
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col">
                  <div className="flex-1 overflow-y-auto space-y-4 mb-4">
                    {chatMessages.map((message) => (
                      <div key={message.id} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] p-3 rounded-lg ${
                          message.sender === 'user' 
                            ? 'bg-blue-600 text-white' 
                            : 'bg-gray-100 text-gray-900'
                        }`}>
                          <div className="flex items-center mb-1">
                            {message.sender === 'user' ? (
                              <User className="h-4 w-4 mr-2" />
                            ) : (
                              <Bot className="h-4 w-4 mr-2 text-blue-600" />
                            )}
                            <span className="text-sm font-medium">
                              {message.sender === 'user' ? 'You' : 'AI Advisor'}
                            </span>
                          </div>
                          <p className="text-sm">{message.message}</p>
                          <span className="text-xs opacity-75 mt-1 block">
                            {message.timestamp.toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                    ))}
                    {isTyping && (
                      <div className="flex justify-start">
                        <div className="bg-gray-100 p-3 rounded-lg">
                          <div className="flex items-center">
                            <Bot className="h-4 w-4 mr-2 text-blue-600" />
                            <div className="flex space-x-1">
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <Input
                      value={currentMessage}
                      onChange={(e) => setCurrentMessage(e.target.value)}
                      placeholder="Ask about budgeting, investments, debt management..."
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    />
                    <Button onClick={handleSendMessage} disabled={!currentMessage.trim()}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => setCurrentMessage('How can I improve my budget?')}
                  >
                    <Target className="mr-2 h-4 w-4" />
                    Budget Analysis
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => setCurrentMessage('What investments do you recommend?')}
                  >
                    <TrendingUp className="mr-2 h-4 w-4" />
                    Investment Advice
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => setCurrentMessage('Help me pay off my debt faster')}
                  >
                    <CreditCard className="mr-2 h-4 w-4" />
                    Debt Strategy
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => setCurrentMessage('How much should I save for retirement?')}
                  >
                    <PiggyBank className="mr-2 h-4 w-4" />
                    Retirement Planning
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Financial Health Score</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center mb-4">
                    <div className="text-3xl font-bold text-green-600">82/100</div>
                    <div className="text-sm text-gray-600">Excellent</div>
                  </div>
                  <Progress value={82} className="mb-4" />
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Emergency Fund</span>
                      <span className="text-yellow-600">Fair</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Debt Management</span>
                      <span className="text-green-600">Good</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Investment Diversity</span>
                      <span className="text-green-600">Excellent</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Savings Rate</span>
                      <span className="text-green-600">Good</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Recommendations Tab */}
        {activeTab === 'recommendations' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {recommendations.map((rec) => (
              <Card key={rec.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      {getTypeIcon(rec.type)}
                      <div>
                        <CardTitle className="text-lg">{rec.title}</CardTitle>
                        <Badge className={`text-xs ${getPriorityColor(rec.priority)}`}>
                          {rec.priority.toUpperCase()} PRIORITY
                        </Badge>
                      </div>
                    </div>
                    {rec.potentialSavings > 0 && (
                      <div className="text-right">
                        <div className="text-2xl font-bold text-green-600">
                          ${rec.potentialSavings.toLocaleString()}
                        </div>
                        <div className="text-sm text-gray-600">annual savings</div>
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{rec.description}</p>
                  
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-1">
                      <span>Confidence Level</span>
                      <span>{rec.confidence}%</span>
                    </div>
                    <Progress value={rec.confidence} className="h-2" />
                  </div>

                  <div className="mb-4">
                    <h4 className="font-semibold text-sm mb-2">Action Items:</h4>
                    <ul className="space-y-1">
                      {rec.actionItems.map((item, index) => (
                        <li key={index} className="text-sm text-gray-600 flex items-start">
                          <span className="w-1.5 h-1.5 bg-blue-600 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex justify-between items-center text-sm text-gray-600">
                    <span>Est. Implementation: {rec.estimatedImplementationTime}</span>
                    <Button size="sm">
                      Start Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Insights Tab */}
        {activeTab === 'insights' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <TrendingDown className="mr-2 h-5 w-5 text-green-600" />
                  Monthly Spending
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600 mb-1">
                  {financialInsights.monthlySpendingTrend > 0 ? '+' : ''}{financialInsights.monthlySpendingTrend}%
                </div>
                <p className="text-sm text-gray-600">vs. last month</p>
                <p className="text-sm text-green-600 mt-2">Great job reducing expenses!</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <PiggyBank className="mr-2 h-5 w-5 text-blue-600" />
                  Savings Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600 mb-1">
                  {financialInsights.savingsRate}%
                </div>
                <p className="text-sm text-gray-600">of income saved</p>
                <Progress value={financialInsights.savingsRate} className="mt-2" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <TrendingUp className="mr-2 h-5 w-5 text-green-600" />
                  Investment Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600 mb-1">
                  +{financialInsights.investmentPerformance}%
                </div>
                <p className="text-sm text-gray-600">YTD return</p>
                <p className="text-sm text-green-600 mt-2">Outperforming market</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <BarChart3 className="mr-2 h-5 w-5 text-purple-600" />
                  Credit Score
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600 mb-1">
                  {financialInsights.creditScore}
                </div>
                <p className="text-sm text-gray-600">Excellent range</p>
                <div className="mt-2 text-sm">
                  <div className="flex justify-between">
                    <span>Change this month:</span>
                    <span className="text-green-600">+12 points</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <AlertCircle className="mr-2 h-5 w-5 text-orange-600" />
                  Debt-to-Income
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600 mb-1">
                  {financialInsights.debtToIncomeRatio}%
                </div>
                <p className="text-sm text-gray-600">Healthy ratio</p>
                <Progress value={financialInsights.debtToIncomeRatio} className="mt-2" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Target className="mr-2 h-5 w-5 text-yellow-600" />
                  Emergency Fund
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600 mb-1">
                  {financialInsights.emergencyFundMonths} months
                </div>
                <p className="text-sm text-gray-600">of expenses covered</p>
                <p className="text-sm text-yellow-600 mt-2">Needs improvement</p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}