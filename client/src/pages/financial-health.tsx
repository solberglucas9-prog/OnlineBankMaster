import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Heart, TrendingUp, TrendingDown, Target, Trophy, Lightbulb, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function FinancialHealthPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch financial health data
  const { data: healthData, isLoading } = useQuery({
    queryKey: ["/api/financial-health"],
    enabled: !!user,
  });

  // Fetch recommendations
  const { data: recommendations } = useQuery({
    queryKey: ["/api/ai/recommendations"],
    enabled: !!user,
  });

  // Fetch insights
  const { data: insights } = useQuery({
    queryKey: ["/api/ai/insights"],
    enabled: !!user,
  });

  // Recalculate health score
  const recalculateMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("/api/financial-health/recalculate", {
        method: "POST",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/financial-health"] });
      toast({ title: "Financial health score updated" });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({ title: "Failed to update health score", variant: "destructive" });
    },
  });

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const overallScore = healthData?.overallScore || 0;
  const breakdown = healthData?.breakdown || [];
  const achievements = healthData?.achievements || [];
  const improvements = healthData?.improvements || [];

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadge = (score: number) => {
    if (score >= 90) return { variant: "default" as const, text: "Excellent" };
    if (score >= 80) return { variant: "secondary" as const, text: "Very Good" };
    if (score >= 70) return { variant: "secondary" as const, text: "Good" };
    if (score >= 60) return { variant: "outline" as const, text: "Fair" };
    return { variant: "destructive" as const, text: "Needs Work" };
  };

  const scoreBadge = getScoreBadge(overallScore);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Heart className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold">Financial Health</h1>
              <p className="text-muted-foreground">Your comprehensive financial wellness dashboard</p>
            </div>
          </div>
          <Button
            onClick={() => recalculateMutation.mutate()}
            disabled={recalculateMutation.isPending}
            variant="outline"
          >
            Refresh Score
          </Button>
        </div>

        {/* Overall Score Card */}
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-primary/10" />
          <CardHeader className="relative">
            <CardTitle className="flex items-center justify-between">
              <span>Overall Financial Health Score</span>
              <Badge variant={scoreBadge.variant}>{scoreBadge.text}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="relative">
            <div className="flex items-center gap-8">
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-4">
                  <div className={`text-6xl font-bold ${getScoreColor(overallScore)}`}>
                    {overallScore}
                  </div>
                  <div className="text-2xl text-muted-foreground">/100</div>
                </div>
                <Progress value={overallScore} className="h-3" />
              </div>
              <div className="text-center">
                <Heart className={`h-16 w-16 mx-auto mb-2 ${getScoreColor(overallScore)}`} />
                <p className="text-sm text-muted-foreground">Last updated</p>
                <p className="text-sm font-medium">
                  {healthData?.lastCalculated ? new Date(healthData.lastCalculated).toLocaleDateString() : 'Never'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="breakdown" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="breakdown">Score Breakdown</TabsTrigger>
            <TabsTrigger value="recommendations">AI Recommendations</TabsTrigger>
            <TabsTrigger value="insights">Spending Insights</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
          </TabsList>

          <TabsContent value="breakdown" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {breakdown.map((item: any, index: number) => (
                <Card key={index}>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg flex items-center justify-between">
                      {item.category}
                      <span className={`text-xl font-bold ${getScoreColor(item.score)}`}>
                        {item.score}
                      </span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Progress value={item.score} className="mb-3" />
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Weight: {(item.weight * 100).toFixed(0)}%</span>
                      <span className="text-muted-foreground">Impact: {item.impact.toFixed(1)} pts</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {improvements.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5" />
                    Improvement Areas
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {improvements.map((improvement: string, index: number) => (
                      <div key={index} className="flex items-start gap-2 p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
                        <TrendingUp className="h-4 w-4 text-yellow-600 mt-0.5" />
                        <span className="text-sm">{improvement}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-4">
            {recommendations && recommendations.length > 0 ? (
              <div className="space-y-4">
                {recommendations.map((rec: any, index: number) => (
                  <Card key={index}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <Target className="h-5 w-5" />
                          {rec.title}
                        </span>
                        <div className="flex items-center gap-2">
                          {rec.potentialSavings && (
                            <Badge variant="secondary">
                              Save ${rec.potentialSavings.toFixed(2)}
                            </Badge>
                          )}
                          <Badge variant={rec.priority === 'high' ? 'destructive' : rec.priority === 'medium' ? 'secondary' : 'outline'}>
                            {rec.priority}
                          </Badge>
                        </div>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground mb-3">{rec.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">Confidence:</span>
                          <Progress value={rec.confidence * 100} className="w-20 h-2" />
                          <span className="text-sm font-medium">{(rec.confidence * 100).toFixed(0)}%</span>
                        </div>
                        <Button size="sm" variant="outline">
                          Take Action
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No recommendations available at the moment</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="insights" className="space-y-4">
            {insights && insights.length > 0 ? (
              <div className="space-y-4">
                {insights.map((insight: any, index: number) => (
                  <Card key={index}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          {insight.trend === 'increasing' ? 
                            <TrendingUp className="h-5 w-5 text-red-500" /> : 
                            insight.trend === 'decreasing' ? 
                            <TrendingDown className="h-5 w-5 text-green-500" /> :
                            <TrendingUp className="h-5 w-5 text-blue-500" />
                          }
                          {insight.category} Spending
                        </span>
                        <Badge variant={insight.trend === 'increasing' ? 'destructive' : 'secondary'}>
                          {insight.trend}
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-2xl font-bold">${insight.amount.toFixed(2)}</span>
                        <span className="text-sm text-muted-foreground">{insight.period}</span>
                      </div>
                      <p className="text-muted-foreground">{insight.recommendation}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No spending insights available yet</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="achievements" className="space-y-4">
            {achievements.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {achievements.map((achievement: string, index: number) => (
                  <Card key={index} className="text-center">
                    <CardContent className="pt-6">
                      <Trophy className="h-8 w-8 text-yellow-500 mx-auto mb-3" />
                      <h3 className="font-semibold mb-2">{achievement}</h3>
                      <p className="text-sm text-muted-foreground">Congratulations on reaching this milestone!</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <Star className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Keep working towards your financial goals to earn achievements!</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}