import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, User, Send, TrendingUp, Target, AlertCircle, Lightbulb } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface ChatMessage {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: string;
  suggestions?: string[];
}

interface FinancialInsight {
  id: string;
  category: 'spending' | 'saving' | 'investment' | 'risk';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  actionable: boolean;
  recommendation?: string;
}

interface CoachingSession {
  messages: ChatMessage[];
  insights: FinancialInsight[];
  userProfile: {
    financialGoals: string[];
    riskTolerance: string;
    currentFocus: string;
  };
}

const mockSession: CoachingSession = {
  messages: [
    {
      id: "1",
      type: "assistant",
      content: "Hello! I'm your AI Financial Coach. I've analyzed your account and noticed some patterns I'd like to discuss. How can I help you improve your financial wellness today?",
      timestamp: "2024-07-20T10:00:00Z",
      suggestions: [
        "Review my spending patterns",
        "Help me create a budget",
        "Investment recommendations",
        "Savings optimization"
      ]
    }
  ],
  insights: [
    {
      id: "1",
      category: "spending",
      title: "High Entertainment Spending",
      description: "Your entertainment spending has increased 23% over the last 3 months, significantly above the recommended 10% of income.",
      impact: "medium",
      actionable: true,
      recommendation: "Consider setting a monthly entertainment budget of $400 to align with financial best practices."
    },
    {
      id: "2",
      category: "saving",
      title: "Emergency Fund Gap",
      description: "Your current emergency fund covers only 2.1 months of expenses. Financial experts recommend 3-6 months.",
      impact: "high",
      actionable: true,
      recommendation: "Increase monthly emergency fund contributions by $300 to reach target in 8 months."
    },
    {
      id: "3",
      category: "investment",
      title: "Portfolio Diversification Opportunity",
      description: "Your investment portfolio is heavily weighted in technology stocks (68%). Consider broader diversification.",
      impact: "medium",
      actionable: true,
      recommendation: "Gradually rebalance to include healthcare, consumer goods, and international markets."
    },
    {
      id: "4",
      category: "risk",
      title: "Debt-to-Income Optimization",
      description: "Your debt-to-income ratio of 12% is excellent and well below the recommended 36% threshold.",
      impact: "low",
      actionable: false,
      recommendation: "Maintain current debt management strategy."
    }
  ],
  userProfile: {
    financialGoals: ["Emergency Fund", "Retirement Savings", "Home Down Payment"],
    riskTolerance: "Moderate",
    currentFocus: "Saving for Emergency Fund"
  }
};

export default function AIFinancialCoach() {
  const { toast } = useToast();
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const { data: session = mockSession, isLoading } = useQuery<CoachingSession>({
    queryKey: ["/api/ai-coach/session"],
  });

  const sendMessageMutation = useMutation({
    mutationFn: (message: string) =>
      apiRequest("/api/ai-coach/message", {
        method: "POST",
        body: JSON.stringify({ message }),
      }),
    onMutate: () => {
      setIsTyping(true);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ai-coach/session"] });
      setInputMessage("");
      setIsTyping(false);
    },
    onError: () => {
      setIsTyping(false);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = () => {
    if (inputMessage.trim()) {
      sendMessageMutation.mutate(inputMessage.trim());
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputMessage(suggestion);
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return "bg-red-100 text-red-800";
      case 'medium': return "bg-yellow-100 text-yellow-800";
      case 'low': return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'spending': return <TrendingUp className="h-4 w-4" />;
      case 'saving': return <Target className="h-4 w-4" />;
      case 'investment': return <TrendingUp className="h-4 w-4" />;
      case 'risk': return <AlertCircle className="h-4 w-4" />;
      default: return <Lightbulb className="h-4 w-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading AI Financial Coach...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Financial Coach</h1>
        <p className="text-gray-600">Personalized financial coaching with animated interactions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chat Interface */}
        <div className="lg:col-span-2">
          <Card className="h-[600px] flex flex-col">
            <CardHeader className="border-b">
              <CardTitle className="flex items-center">
                <Bot className="h-5 w-5 mr-2 text-blue-600" />
                Financial Coach
                <Badge className="ml-2 bg-green-100 text-green-800">Online</Badge>
              </CardTitle>
            </CardHeader>
            
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {session.messages.map((message) => (
                  <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`flex items-start space-x-2 max-w-[80%] ${message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        message.type === 'user' ? 'bg-blue-600' : 'bg-gray-600'
                      }`}>
                        {message.type === 'user' ? (
                          <User className="h-4 w-4 text-white" />
                        ) : (
                          <Bot className="h-4 w-4 text-white" />
                        )}
                      </div>
                      <div className={`p-3 rounded-lg ${
                        message.type === 'user' 
                          ? 'bg-blue-600 text-white' 
                          : 'bg-gray-100 text-gray-900'
                      }`}>
                        <p className="text-sm">{message.content}</p>
                        <p className="text-xs opacity-70 mt-1">
                          {new Date(message.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="flex items-start space-x-2">
                      <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center">
                        <Bot className="h-4 w-4 text-white" />
                      </div>
                      <div className="bg-gray-100 p-3 rounded-lg">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Quick Suggestions */}
            {session.messages[session.messages.length - 1]?.suggestions && (
              <div className="p-4 border-t bg-gray-50">
                <p className="text-sm text-gray-600 mb-2">Quick suggestions:</p>
                <div className="flex flex-wrap gap-2">
                  {session.messages[session.messages.length - 1].suggestions?.map((suggestion, index) => (
                    <Button
                      key={index}
                      size="sm"
                      variant="outline"
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="text-xs"
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Message Input */}
            <div className="p-4 border-t">
              <div className="flex space-x-2">
                <Input
                  placeholder="Ask me about your finances..."
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  disabled={sendMessageMutation.isPending}
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!inputMessage.trim() || sendMessageMutation.isPending}
                  size="icon"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Insights Panel */}
        <div className="space-y-6">
          {/* User Profile */}
          <Card>
            <CardHeader>
              <CardTitle>Your Financial Profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Current Focus</p>
                <p className="font-semibold">{session.userProfile.currentFocus}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Risk Tolerance</p>
                <Badge variant="outline">{session.userProfile.riskTolerance}</Badge>
              </div>
              <div>
                <p className="text-sm text-gray-600">Goals</p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {session.userProfile.financialGoals.map((goal, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {goal}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Insights */}
          <Card>
            <CardHeader>
              <CardTitle>AI Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {session.insights.map((insight) => (
                  <div key={insight.id} className="border rounded-lg p-3">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        {getCategoryIcon(insight.category)}
                        <h4 className="font-semibold text-sm">{insight.title}</h4>
                      </div>
                      <Badge className={getImpactColor(insight.impact)}>
                        {insight.impact.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-600 mb-2">{insight.description}</p>
                    {insight.actionable && insight.recommendation && (
                      <div className="p-2 bg-blue-50 rounded text-xs">
                        <p className="text-blue-800">
                          <strong>Recommendation:</strong> {insight.recommendation}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start text-sm">
                <Target className="h-4 w-4 mr-2" />
                Set New Financial Goal
              </Button>
              <Button variant="outline" className="w-full justify-start text-sm">
                <TrendingUp className="h-4 w-4 mr-2" />
                Review Investment Portfolio
              </Button>
              <Button variant="outline" className="w-full justify-start text-sm">
                <AlertCircle className="h-4 w-4 mr-2" />
                Risk Assessment
              </Button>
              <Button variant="outline" className="w-full justify-start text-sm">
                <Lightbulb className="h-4 w-4 mr-2" />
                Get Personalized Tips
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}