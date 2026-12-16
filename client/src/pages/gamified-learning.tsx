import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Star, BookOpen, Target, Zap, Award, Brain, GraduationCap, CheckCircle, Play } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function GamifiedLearningPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTutorial, setSelectedTutorial] = useState<any>(null);

  // Fetch user progress
  const { data: userProgress, isLoading } = useQuery<any>({
    queryKey: ["/api/gamified/progress"],
    enabled: !!user,
  });

  // Fetch available tutorials
  const { data: tutorials } = useQuery<any>({
    queryKey: ["/api/gamified/tutorials"],
    enabled: !!user,
  });

  // Fetch leaderboard
  const { data: leaderboard } = useQuery<any>({
    queryKey: ["/api/gamified/leaderboard"],
    enabled: !!user,
  });

  // Start tutorial
  const startTutorialMutation = useMutation({
    mutationFn: async (tutorialId: number) => {
      return await apiRequest(`/api/gamified/tutorials/${tutorialId}/start`, {
        method: "POST",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/gamified/progress"] });
      toast({ title: "Tutorial started! Good luck!" });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/login";
        }, 500);
        return;
      }
      toast({ title: "Failed to start tutorial", variant: "destructive" });
    },
  });

  // Complete tutorial
  const completeTutorialMutation = useMutation({
    mutationFn: async (data: { tutorialId: number; score: number }) => {
      const res = await apiRequest(`/api/gamified/tutorials/${data.tutorialId}/complete`, {
        method: "POST",
        body: JSON.stringify({ score: data.score }),
      });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/gamified/progress"] });
      toast({ title: `Tutorial completed! You earned ${data?.pointsEarned ?? 0} points!` });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/login";
        }, 500);
        return;
      }
      toast({ title: "Failed to complete tutorial", variant: "destructive" });
    },
  });

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const progress = userProgress || {
    level: 1,
    totalPoints: 0,
    pointsToNextLevel: 100,
    currentStreak: 0,
    achievements: [],
    completedTutorials: 0,
    badges: []
  };

  const levelProgress = (progress.totalPoints % progress.pointsToNextLevel) / progress.pointsToNextLevel * 100;

  const getLevelBadge = (level: number) => {
    if (level >= 10) return { name: "Expert", color: "bg-purple-500", icon: <Trophy className="h-4 w-4" /> };
    if (level >= 5) return { name: "Advanced", color: "bg-blue-500", icon: <Star className="h-4 w-4" /> };
    if (level >= 3) return { name: "Intermediate", color: "bg-green-500", icon: <Target className="h-4 w-4" /> };
    return { name: "Beginner", color: "bg-gray-500", icon: <BookOpen className="h-4 w-4" /> };
  };

  const getTutorialIcon = (category: string) => {
    switch (category) {
      case 'basics':
        return <BookOpen className="h-5 w-5" />;
      case 'budgeting':
        return <Target className="h-5 w-5" />;
      case 'investing':
        return <Trophy className="h-5 w-5" />;
      case 'credit':
        return <Star className="h-5 w-5" />;
      default:
        return <Brain className="h-5 w-5" />;
    }
  };

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner':
        return <Badge variant="secondary">Beginner</Badge>;
      case 'intermediate':
        return <Badge variant="default">Intermediate</Badge>;
      case 'advanced':
        return <Badge variant="destructive">Advanced</Badge>;
      default:
        return <Badge variant="outline">{difficulty}</Badge>;
    }
  };

  const levelBadge = getLevelBadge(progress.level);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <GraduationCap className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Financial Learning Hub</h1>
            <p className="text-muted-foreground">Learn, practice, and master financial concepts through interactive tutorials</p>
          </div>
        </div>

        {/* User Progress Overview */}
        <Card className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-primary/10" />
          <CardHeader className="relative">
            <CardTitle className="flex items-center justify-between">
              <span>Your Learning Progress</span>
              <div className="flex items-center gap-2">
                <div className={`${levelBadge.color} text-white px-3 py-1 rounded-full flex items-center gap-2`}>
                  {levelBadge.icon}
                  Level {progress.level} - {levelBadge.name}
                </div>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="relative space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{progress.totalPoints}</div>
                <div className="text-sm text-muted-foreground">Total Points</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">{progress.currentStreak}</div>
                <div className="text-sm text-muted-foreground">Day Streak</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{progress.completedTutorials}</div>
                <div className="text-sm text-muted-foreground">Completed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{progress.achievements?.length || 0}</div>
                <div className="text-sm text-muted-foreground">Achievements</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress to Level {progress.level + 1}</span>
                <span>{progress.totalPoints % progress.pointsToNextLevel}/{progress.pointsToNextLevel} XP</span>
              </div>
              <Progress value={levelProgress} className="h-3" />
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="tutorials" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="tutorials">Tutorials</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
            <TabsTrigger value="badges">Badges</TabsTrigger>
          </TabsList>

          <TabsContent value="tutorials" className="space-y-4">
            <div className="grid gap-4">
              {tutorials && tutorials.length > 0 ? (
                tutorials.map((tutorial: any) => {
                  const isCompleted = progress.completedTutorials?.includes?.(tutorial.id);
                  const isUnlocked = tutorial.requiredLevel <= progress.level;

                  return (
                    <Card key={tutorial.id} className={`transition-all ${!isUnlocked ? 'opacity-50' : ''}`}>
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          <span className="flex items-center gap-2">
                            {getTutorialIcon(tutorial.category)}
                            {tutorial.title}
                            {isCompleted && <CheckCircle className="h-5 w-5 text-green-600" />}
                          </span>
                          <div className="flex items-center gap-2">
                            {getDifficultyBadge(tutorial.difficulty)}
                            <Badge variant="outline">{tutorial.pointsReward} XP</Badge>
                          </div>
                        </CardTitle>
                        <CardDescription>{tutorial.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span>⏱️ {tutorial.estimatedDuration} min</span>
                            <span>📚 {tutorial.category}</span>
                            {tutorial.requiredLevel > 1 && (
                              <span>🔒 Level {tutorial.requiredLevel} required</span>
                            )}
                          </div>
                          <div className="flex gap-2">
                            {isCompleted ? (
                              <Button variant="outline" disabled>
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Completed
                              </Button>
                            ) : isUnlocked ? (
                              <Button
                                onClick={() => {
                                  setSelectedTutorial(tutorial);
                                  startTutorialMutation.mutate(tutorial.id);
                                }}
                                disabled={startTutorialMutation.isPending}
                              >
                                <Play className="h-4 w-4 mr-1" />
                                Start Tutorial
                              </Button>
                            ) : (
                              <Button variant="outline" disabled>
                                🔒 Locked
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })
              ) : (
                <Card>
                  <CardContent className="text-center py-12">
                    <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Tutorials Available</h3>
                    <p className="text-muted-foreground">Check back later for new learning content</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="achievements" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {progress.achievements && progress.achievements.length > 0 ? (
                progress.achievements.map((achievement: any, index: number) => (
                  <Card key={index}>
                    <CardContent className="text-center pt-6">
                      <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Trophy className="h-8 w-8 text-yellow-600" />
                      </div>
                      <h3 className="font-semibold mb-2">{achievement.name}</h3>
                      <p className="text-sm text-muted-foreground mb-3">{achievement.description}</p>
                      <Badge variant="default">{achievement.pointsEarned} XP</Badge>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="col-span-full">
                  <Card>
                    <CardContent className="text-center py-12">
                      <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No Achievements Yet</h3>
                      <p className="text-muted-foreground">Complete tutorials and challenges to earn achievements</p>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>

            {/* Available Achievements */}
            <Card>
              <CardHeader>
                <CardTitle>Available Achievements</CardTitle>
                <CardDescription>Goals you can work towards</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg opacity-75">
                    <div className="flex items-center gap-3 mb-2">
                      <Zap className="h-5 w-5 text-orange-500" />
                      <span className="font-medium">First Steps</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Complete your first tutorial</p>
                    <Badge variant="outline" className="mt-2">50 XP</Badge>
                  </div>
                  <div className="p-4 border rounded-lg opacity-75">
                    <div className="flex items-center gap-3 mb-2">
                      <Target className="h-5 w-5 text-blue-500" />
                      <span className="font-medium">Perfect Score</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Score 100% on any tutorial</p>
                    <Badge variant="outline" className="mt-2">100 XP</Badge>
                  </div>
                  <div className="p-4 border rounded-lg opacity-75">
                    <div className="flex items-center gap-3 mb-2">
                      <Trophy className="h-5 w-5 text-purple-500" />
                      <span className="font-medium">Learning Streak</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Complete tutorials 7 days in a row</p>
                    <Badge variant="outline" className="mt-2">200 XP</Badge>
                  </div>
                  <div className="p-4 border rounded-lg opacity-75">
                    <div className="flex items-center gap-3 mb-2">
                      <Star className="h-5 w-5 text-yellow-500" />
                      <span className="font-medium">Financial Expert</span>
                    </div>
                    <p className="text-sm text-muted-foreground">Complete all tutorials in a category</p>
                    <Badge variant="outline" className="mt-2">500 XP</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="leaderboard" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Learning Leaderboard</CardTitle>
                <CardDescription>See how you rank among other learners</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {leaderboard && leaderboard.length > 0 ? (
                    leaderboard.map((user: any, index: number) => (
                      <div key={user.id} className={`flex items-center justify-between p-3 rounded-lg ${user.id === userProgress?.userId ? 'bg-primary/10 border-primary/20 border' : 'border'}`}>
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                            index === 0 ? 'bg-yellow-500' : 
                            index === 1 ? 'bg-gray-400' : 
                            index === 2 ? 'bg-amber-600' : 'bg-gray-300'
                          }`}>
                            {index + 1}
                          </div>
                          <div>
                            <p className="font-medium">{user.name}</p>
                            <p className="text-sm text-muted-foreground">Level {user.level}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">{user.totalPoints} XP</p>
                          <p className="text-sm text-muted-foreground">{user.completedTutorials} completed</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      No leaderboard data available
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="badges" className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {progress.badges && progress.badges.length > 0 ? (
                progress.badges.map((badge: any, index: number) => (
                  <Card key={index} className="text-center">
                    <CardContent className="pt-6">
                      <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/60 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Award className="h-8 w-8 text-white" />
                      </div>
                      <h4 className="font-medium text-sm">{badge.name}</h4>
                      <p className="text-xs text-muted-foreground mt-1">{badge.description}</p>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="col-span-full">
                  <Card>
                    <CardContent className="text-center py-12">
                      <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">No Badges Earned</h3>
                      <p className="text-muted-foreground">Complete achievements to earn special badges</p>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}