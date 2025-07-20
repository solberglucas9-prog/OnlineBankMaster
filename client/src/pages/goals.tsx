import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Target, Calendar, DollarSign, Plus, TrendingUp, Trophy, PiggyBank, Home, Car, GraduationCap } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const goalSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
  targetAmount: z.string().min(1, "Target amount is required"),
  targetDate: z.string().min(1, "Target date is required"),
  priority: z.string().min(1, "Priority is required"),
});

const contributionSchema = z.object({
  amount: z.string().min(1, "Amount is required"),
  note: z.string().optional(),
});

export default function GoalsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [createGoalOpen, setCreateGoalOpen] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<any>(null);
  const [contributeOpen, setContributeOpen] = useState(false);

  const goalForm = useForm<z.infer<typeof goalSchema>>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "",
      targetAmount: "",
      targetDate: "",
      priority: "",
    },
  });

  const contributionForm = useForm<z.infer<typeof contributionSchema>>({
    resolver: zodResolver(contributionSchema),
    defaultValues: {
      amount: "",
      note: "",
    },
  });

  // Fetch financial goals
  const { data: goals, isLoading } = useQuery({
    queryKey: ["/api/goals"],
    enabled: !!user,
  });

  // Fetch goal contributions
  const { data: contributions } = useQuery({
    queryKey: ["/api/goals", selectedGoal?.id, "contributions"],
    enabled: !!user && !!selectedGoal,
  });

  // Create goal
  const createGoalMutation = useMutation({
    mutationFn: async (data: z.infer<typeof goalSchema>) => {
      return await apiRequest("/api/goals", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      toast({ title: "Financial goal created successfully" });
      setCreateGoalOpen(false);
      goalForm.reset();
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
      toast({ title: "Failed to create goal", variant: "destructive" });
    },
  });

  // Make contribution
  const contributeMutation = useMutation({
    mutationFn: async (data: z.infer<typeof contributionSchema>) => {
      return await apiRequest(`/api/goals/${selectedGoal.id}/contribute`, {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/goals", selectedGoal?.id, "contributions"] });
      toast({ title: "Contribution added successfully" });
      setContributeOpen(false);
      contributionForm.reset();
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
      toast({ title: "Failed to add contribution", variant: "destructive" });
    },
  });

  const getGoalIcon = (category: string) => {
    switch (category) {
      case 'emergency_fund':
        return <PiggyBank className="h-5 w-5" />;
      case 'home':
        return <Home className="h-5 w-5" />;
      case 'vehicle':
        return <Car className="h-5 w-5" />;
      case 'education':
        return <GraduationCap className="h-5 w-5" />;
      case 'retirement':
        return <Trophy className="h-5 w-5" />;
      default:
        return <Target className="h-5 w-5" />;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return <Badge variant="destructive">High Priority</Badge>;
      case 'medium':
        return <Badge variant="secondary">Medium Priority</Badge>;
      case 'low':
        return <Badge variant="outline">Low Priority</Badge>;
      default:
        return <Badge variant="secondary">{priority}</Badge>;
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 100) return 'bg-green-500';
    if (progress >= 75) return 'bg-blue-500';
    if (progress >= 50) return 'bg-yellow-500';
    return 'bg-gray-500';
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const activeGoals = goals?.filter((goal: any) => goal.status === 'active') || [];
  const completedGoals = goals?.filter((goal: any) => goal.status === 'completed') || [];

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Target className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold">Financial Goals</h1>
              <p className="text-muted-foreground">Set and track your financial objectives</p>
            </div>
          </div>
          <Dialog open={createGoalOpen} onOpenChange={setCreateGoalOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Goal
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Financial Goal</DialogTitle>
                <DialogDescription>
                  Set a new financial goal to work towards
                </DialogDescription>
              </DialogHeader>
              <Form {...goalForm}>
                <form onSubmit={goalForm.handleSubmit((data) => createGoalMutation.mutate(data))} className="space-y-4">
                  <FormField
                    control={goalForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Goal Title</FormLabel>
                        <FormControl>
                          <Input placeholder="Emergency Fund" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={goalForm.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Input placeholder="Save 6 months of expenses for emergencies" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={goalForm.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="emergency_fund">Emergency Fund</SelectItem>
                              <SelectItem value="home">Home Purchase</SelectItem>
                              <SelectItem value="vehicle">Vehicle</SelectItem>
                              <SelectItem value="education">Education</SelectItem>
                              <SelectItem value="retirement">Retirement</SelectItem>
                              <SelectItem value="vacation">Vacation</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={goalForm.control}
                      name="priority"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Priority</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select priority" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="high">High</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="low">Low</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={goalForm.control}
                      name="targetAmount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Target Amount</FormLabel>
                          <FormControl>
                            <Input placeholder="10000" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={goalForm.control}
                      name="targetDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Target Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setCreateGoalOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createGoalMutation.isPending}>
                      Create Goal
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Goals Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Goals</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeGoals.length}</div>
              <p className="text-xs text-muted-foreground">
                {completedGoals.length} completed this year
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Target</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${activeGoals.reduce((sum: number, goal: any) => sum + parseFloat(goal.targetAmount), 0).toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Across all active goals
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Saved</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${activeGoals.reduce((sum: number, goal: any) => sum + parseFloat(goal.currentAmount), 0).toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Progress towards goals
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="active" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="active">Active Goals</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
            <TabsTrigger value="insights">Goal Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-4">
            {activeGoals.length > 0 ? (
              <div className="grid gap-4">
                {activeGoals.map((goal: any) => {
                  const progress = (parseFloat(goal.currentAmount) / parseFloat(goal.targetAmount)) * 100;
                  const daysLeft = Math.ceil((new Date(goal.targetDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                  const monthlyRequired = daysLeft > 0 ? 
                    (parseFloat(goal.targetAmount) - parseFloat(goal.currentAmount)) / (daysLeft / 30) : 0;

                  return (
                    <Card key={goal.id}>
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          <span className="flex items-center gap-2">
                            {getGoalIcon(goal.category)}
                            {goal.title}
                          </span>
                          {getPriorityBadge(goal.priority)}
                        </CardTitle>
                        <CardDescription>{goal.description}</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Progress</span>
                            <span>{progress.toFixed(1)}%</span>
                          </div>
                          <Progress value={progress} className="h-3" />
                          <div className="flex justify-between text-sm text-muted-foreground">
                            <span>${parseFloat(goal.currentAmount).toLocaleString()} saved</span>
                            <span>${parseFloat(goal.targetAmount).toLocaleString()} target</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-2">
                          <div>
                            <p className="text-sm text-muted-foreground">Target Date</p>
                            <p className="font-medium">{new Date(goal.targetDate).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Days Left</p>
                            <p className="font-medium">{daysLeft > 0 ? daysLeft : 'Overdue'}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Monthly Need</p>
                            <p className="font-medium">${monthlyRequired.toFixed(2)}</p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t">
                          <Button
                            variant="outline"
                            onClick={() => {
                              setSelectedGoal(goal);
                              // Show contributions history
                            }}
                          >
                            View History
                          </Button>
                          <Dialog open={contributeOpen} onOpenChange={setContributeOpen}>
                            <DialogTrigger asChild>
                              <Button
                                onClick={() => setSelectedGoal(goal)}
                              >
                                <Plus className="h-4 w-4 mr-1" />
                                Contribute
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Add Contribution</DialogTitle>
                                <DialogDescription>
                                  Make a contribution to "{selectedGoal?.title}"
                                </DialogDescription>
                              </DialogHeader>
                              <Form {...contributionForm}>
                                <form onSubmit={contributionForm.handleSubmit((data) => contributeMutation.mutate(data))} className="space-y-4">
                                  <FormField
                                    control={contributionForm.control}
                                    name="amount"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Contribution Amount</FormLabel>
                                        <FormControl>
                                          <Input placeholder="100.00" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                  <FormField
                                    control={contributionForm.control}
                                    name="note"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Note (Optional)</FormLabel>
                                        <FormControl>
                                          <Input placeholder="Monthly savings" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                  <div className="flex justify-end gap-2 pt-4">
                                    <Button type="button" variant="outline" onClick={() => setContributeOpen(false)}>
                                      Cancel
                                    </Button>
                                    <Button type="submit" disabled={contributeMutation.isPending}>
                                      Add Contribution
                                    </Button>
                                  </div>
                                </form>
                              </Form>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Active Goals</h3>
                  <p className="text-muted-foreground mb-4">Create your first financial goal to start tracking progress</p>
                  <Button onClick={() => setCreateGoalOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Goal
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="completed" className="space-y-4">
            {completedGoals.length > 0 ? (
              <div className="grid gap-4">
                {completedGoals.map((goal: any) => (
                  <Card key={goal.id}>
                    <CardContent className="flex items-center justify-between p-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                          <Trophy className="h-6 w-6 text-green-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{goal.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            Completed on {new Date(goal.completedDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold">${parseFloat(goal.targetAmount).toLocaleString()}</p>
                        <Badge variant="default">Completed</Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-muted-foreground">No completed goals yet</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="insights" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Goal Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>On Track Goals</span>
                      <span className="text-green-600">
                        {activeGoals.filter((goal: any) => {
                          const progress = (parseFloat(goal.currentAmount) / parseFloat(goal.targetAmount)) * 100;
                          const daysLeft = Math.ceil((new Date(goal.targetDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                          const expectedProgress = ((Date.now() - new Date(goal.createdAt).getTime()) / (new Date(goal.targetDate).getTime() - new Date(goal.createdAt).getTime())) * 100;
                          return progress >= expectedProgress;
                        }).length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Behind Schedule</span>
                      <span className="text-red-600">
                        {activeGoals.filter((goal: any) => {
                          const progress = (parseFloat(goal.currentAmount) / parseFloat(goal.targetAmount)) * 100;
                          const daysLeft = Math.ceil((new Date(goal.targetDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                          const expectedProgress = ((Date.now() - new Date(goal.createdAt).getTime()) / (new Date(goal.targetDate).getTime() - new Date(goal.createdAt).getTime())) * 100;
                          return progress < expectedProgress;
                        }).length}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Completion Rate</span>
                      <span>{goals?.length > 0 ? ((completedGoals.length / goals.length) * 100).toFixed(1) : 0}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded">
                      <p className="text-sm font-medium">Automate Savings</p>
                      <p className="text-xs text-muted-foreground">Set up automatic transfers to reach goals faster</p>
                    </div>
                    <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded">
                      <p className="text-sm font-medium">Emergency Fund Priority</p>
                      <p className="text-xs text-muted-foreground">Consider prioritizing emergency fund for financial security</p>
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