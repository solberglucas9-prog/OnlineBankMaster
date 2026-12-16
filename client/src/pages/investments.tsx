import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { TrendingUp, TrendingDown, DollarSign, PieChart, BarChart3, Plus, Target } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const investmentSchema = z.object({
  symbol: z.string().min(1, "Symbol is required"),
  name: z.string().min(1, "Name is required"),
  type: z.string().min(1, "Type is required"),
  quantity: z.string().min(1, "Quantity is required"),
  averageCost: z.string().min(1, "Average cost is required"),
});

export default function InvestmentsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [addInvestmentOpen, setAddInvestmentOpen] = useState(false);

  const form = useForm<z.infer<typeof investmentSchema>>({
    resolver: zodResolver(investmentSchema) as any,
    defaultValues: {
      symbol: "",
      name: "",
      type: "",
      quantity: "",
      averageCost: "",
    },
  });

  // Fetch portfolio data
  const { data: portfolio, isLoading } = useQuery<any>({
    queryKey: ["/api/investments/portfolio"],
    enabled: !!user,
  });

  // Fetch portfolio history
  const { data: portfolioHistory } = useQuery<any>({
    queryKey: ["/api/investments/history"],
    enabled: !!user,
  });

  // Fetch market trends
  const { data: marketTrends } = useQuery<any>({
    queryKey: ["/api/investments/market-trends"],
    enabled: !!user,
  });

  // Add investment
  const addInvestmentMutation = useMutation({
    mutationFn: async (data: z.infer<typeof investmentSchema>) => {
      return await apiRequest("/api/investments", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/investments/portfolio"] });
      toast({ title: "Investment added successfully" });
      setAddInvestmentOpen(false);
      form.reset();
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
      toast({ title: "Failed to add investment", variant: "destructive" });
    },
  });

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const totalValue = portfolio?.totalValue || 0;
  const totalGainLoss = portfolio?.totalGainLoss || 0;
  const gainLossPercent = totalValue > 0 ? (totalGainLoss / (totalValue - totalGainLoss)) * 100 : 0;
  const investments = portfolio?.investments || [];

  const getGainLossColor = (value: number) => {
    return value >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const getGainLossIcon = (value: number) => {
    return value >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />;
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BarChart3 className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold">Investment Portfolio</h1>
              <p className="text-muted-foreground">Track and manage your investment holdings</p>
            </div>
          </div>
          <Dialog open={addInvestmentOpen} onOpenChange={setAddInvestmentOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Investment
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Investment</DialogTitle>
                <DialogDescription>
                  Add a new investment to your portfolio
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit((data) => addInvestmentMutation.mutate(data))} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="symbol"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Symbol</FormLabel>
                          <FormControl>
                            <Input placeholder="AAPL" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="stock">Stock</SelectItem>
                              <SelectItem value="etf">ETF</SelectItem>
                              <SelectItem value="mutual_fund">Mutual Fund</SelectItem>
                              <SelectItem value="bond">Bond</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Company/Fund Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Apple Inc." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="quantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Quantity</FormLabel>
                          <FormControl>
                            <Input placeholder="10" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="averageCost"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Average Cost per Share</FormLabel>
                          <FormControl>
                            <Input placeholder="150.00" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setAddInvestmentOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={addInvestmentMutation.isPending}>
                      Add Investment
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Portfolio Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Portfolio Value</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${totalValue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                +${(totalValue * 0.02).toFixed(2)} from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Gain/Loss</CardTitle>
              {getGainLossIcon(totalGainLoss)}
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${getGainLossColor(totalGainLoss)}`}>
                {totalGainLoss >= 0 ? '+' : ''}${totalGainLoss.toFixed(2)}
              </div>
              <p className={`text-xs ${getGainLossColor(gainLossPercent)}`}>
                {gainLossPercent >= 0 ? '+' : ''}{gainLossPercent.toFixed(2)}%
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Holdings Count</CardTitle>
              <PieChart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{investments.length}</div>
              <p className="text-xs text-muted-foreground">
                Across {new Set(investments.map((inv: any) => inv.type)).size} asset types
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="holdings" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="holdings">Holdings</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="allocation">Asset Allocation</TabsTrigger>
            <TabsTrigger value="market">Market Insights</TabsTrigger>
          </TabsList>

          <TabsContent value="holdings" className="space-y-4">
            {investments.length > 0 ? (
              <div className="space-y-4">
                {investments.map((investment: any) => {
                  const currentValue = parseFloat(investment.marketValue) || 0;
                  const costBasis = parseFloat(investment.quantity) * parseFloat(investment.averageCost);
                  const gainLoss = currentValue - costBasis;
                  const gainLossPercent = costBasis > 0 ? (gainLoss / costBasis) * 100 : 0;

                  return (
                    <Card key={investment.id}>
                      <CardContent className="flex items-center justify-between p-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                            <span className="font-bold text-primary">{investment.symbol}</span>
                          </div>
                          <div>
                            <h3 className="font-semibold">{investment.name}</h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Badge variant="outline">{investment.type}</Badge>
                              <span>{parseFloat(investment.quantity).toFixed(2)} shares</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="text-right space-y-1">
                          <div className="text-lg font-semibold">${currentValue.toLocaleString()}</div>
                          <div className={`text-sm flex items-center gap-1 ${getGainLossColor(gainLoss)}`}>
                            {getGainLossIcon(gainLoss)}
                            {gainLoss >= 0 ? '+' : ''}${gainLoss.toFixed(2)} ({gainLossPercent >= 0 ? '+' : ''}{gainLossPercent.toFixed(2)}%)
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Cost: ${costBasis.toFixed(2)}
                          </div>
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
                  <h3 className="text-lg font-semibold mb-2">No Investments Yet</h3>
                  <p className="text-muted-foreground mb-4">Start building your portfolio by adding your first investment</p>
                  <Button onClick={() => setAddInvestmentOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Investment
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="performance" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Portfolio Performance</CardTitle>
                <CardDescription>Track your portfolio value over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center border rounded">
                  <p className="text-muted-foreground">Performance chart would be displayed here</p>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Best Performers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {investments
                      .filter((inv: any) => parseFloat(inv.gainLoss || 0) > 0)
                      .slice(0, 3)
                      .map((investment: any) => (
                        <div key={investment.id} className="flex items-center justify-between">
                          <span className="font-medium">{investment.symbol}</span>
                          <span className="text-green-600">
                            +{parseFloat(investment.gainLossPercent || 0).toFixed(2)}%
                          </span>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Underperformers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {investments
                      .filter((inv: any) => parseFloat(inv.gainLoss || 0) < 0)
                      .slice(0, 3)
                      .map((investment: any) => (
                        <div key={investment.id} className="flex items-center justify-between">
                          <span className="font-medium">{investment.symbol}</span>
                          <span className="text-red-600">
                            {parseFloat(investment.gainLossPercent || 0).toFixed(2)}%
                          </span>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="allocation" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Asset Allocation</CardTitle>
                <CardDescription>Distribution of your portfolio by asset type</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {['stock', 'etf', 'bond', 'mutual_fund'].map((type) => {
                    const typeInvestments = investments.filter((inv: any) => inv.type === type);
                    const typeValue = typeInvestments.reduce((sum: number, inv: any) => 
                      sum + parseFloat(inv.marketValue || 0), 0);
                    const percentage = totalValue > 0 ? (typeValue / totalValue) * 100 : 0;

                    return (
                      <div key={type} className="text-center p-4 border rounded-lg">
                        <div className="text-2xl font-bold text-primary">{percentage.toFixed(1)}%</div>
                        <div className="text-sm text-muted-foreground capitalize">{type.replace('_', ' ')}</div>
                        <div className="text-xs text-muted-foreground">${typeValue.toFixed(2)}</div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recommended Allocation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Stocks (Domestic + International)</span>
                    <span className="text-muted-foreground">60-70%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Bonds</span>
                    <span className="text-muted-foreground">20-30%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Alternative Investments</span>
                    <span className="text-muted-foreground">5-10%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Cash</span>
                    <span className="text-muted-foreground">5-10%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="market" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Market Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span>S&P 500</span>
                      <span className="text-green-600">+1.2%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>NASDAQ</span>
                      <span className="text-green-600">+2.1%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Dow Jones</span>
                      <span className="text-red-600">-0.5%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Investment Ideas</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="p-3 border rounded">
                      <h4 className="font-medium">Technology Sector ETF</h4>
                      <p className="text-sm text-muted-foreground">Strong growth potential in AI and cloud computing</p>
                    </div>
                    <div className="p-3 border rounded">
                      <h4 className="font-medium">Renewable Energy Stocks</h4>
                      <p className="text-sm text-muted-foreground">Benefit from green energy transition</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Market News & Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border-l-4 border-primary pl-4">
                    <h4 className="font-medium">Federal Reserve Maintains Interest Rates</h4>
                    <p className="text-sm text-muted-foreground">The Fed kept rates steady, supporting continued market growth...</p>
                  </div>
                  <div className="border-l-4 border-blue-500 pl-4">
                    <h4 className="font-medium">Tech Earnings Season Begins</h4>
                    <p className="text-sm text-muted-foreground">Major technology companies report strong quarterly results...</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}