import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Calculator, CreditCard, Home, Car, Building, Calendar, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const loanApplicationSchema = z.object({
  loanType: z.string().min(1, "Loan type is required"),
  amount: z.string().min(1, "Amount is required"),
  termMonths: z.string().min(1, "Term is required"),
  purpose: z.string().min(1, "Purpose is required"),
  annualIncome: z.string().min(1, "Annual income is required"),
  employmentStatus: z.string().min(1, "Employment status is required"),
});

export default function LoansPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [applicationOpen, setApplicationOpen] = useState(false);

  const form = useForm<z.infer<typeof loanApplicationSchema>>({
    resolver: zodResolver(loanApplicationSchema),
    defaultValues: {
      loanType: "",
      amount: "",
      termMonths: "",
      purpose: "",
      annualIncome: "",
      employmentStatus: "",
    },
  });

  // Fetch user loans
  const { data: loans, isLoading } = useQuery({
    queryKey: ["/api/loans"],
    enabled: !!user,
  });

  // Fetch loan payments for a specific loan
  const getLoanPayments = (loanId: number) => useQuery({
    queryKey: ["/api/loans", loanId, "payments"],
    enabled: !!user && !!loanId,
  });

  // Apply for loan
  const applyMutation = useMutation({
    mutationFn: async (data: z.infer<typeof loanApplicationSchema>) => {
      return await apiRequest("/api/loans/apply", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/loans"] });
      toast({ title: "Loan application submitted successfully" });
      setApplicationOpen(false);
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
      toast({ title: "Failed to submit loan application", variant: "destructive" });
    },
  });

  // Make loan payment
  const paymentMutation = useMutation({
    mutationFn: async (data: { loanId: number; amount: string }) => {
      return await apiRequest("/api/loans/payment", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/loans"] });
      toast({ title: "Payment processed successfully" });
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
      toast({ title: "Failed to process payment", variant: "destructive" });
    },
  });

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const loanTypeIcons = {
    personal: Calculator,
    auto: Car,
    home: Home,
    business: Building,
  };

  const getLoanIcon = (type: string) => {
    const IconComponent = loanTypeIcons[type as keyof typeof loanTypeIcons] || Calculator;
    return <IconComponent className="h-5 w-5" />;
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default">Active</Badge>;
      case 'pending':
        return <Badge variant="secondary">Pending</Badge>;
      case 'paid_off':
        return <Badge variant="outline">Paid Off</Badge>;
      case 'defaulted':
        return <Badge variant="destructive">Defaulted</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Calculator className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold">Loans & Credit</h1>
              <p className="text-muted-foreground">Manage your loans and apply for new credit</p>
            </div>
          </div>
          <Dialog open={applicationOpen} onOpenChange={setApplicationOpen}>
            <DialogTrigger asChild>
              <Button>Apply for Loan</Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Loan Application</DialogTitle>
                <DialogDescription>
                  Fill out the form below to apply for a loan
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit((data) => applyMutation.mutate(data))} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="loanType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Loan Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select loan type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="personal">Personal Loan</SelectItem>
                              <SelectItem value="auto">Auto Loan</SelectItem>
                              <SelectItem value="home">Home Loan</SelectItem>
                              <SelectItem value="business">Business Loan</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="amount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Loan Amount</FormLabel>
                          <FormControl>
                            <Input placeholder="50000" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="termMonths"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Term (Months)</FormLabel>
                          <FormControl>
                            <Input placeholder="60" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="annualIncome"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Annual Income</FormLabel>
                          <FormControl>
                            <Input placeholder="75000" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="purpose"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Purpose</FormLabel>
                        <FormControl>
                          <Input placeholder="Describe the purpose of the loan" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="employmentStatus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Employment Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select employment status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="employed">Employed</SelectItem>
                            <SelectItem value="self_employed">Self Employed</SelectItem>
                            <SelectItem value="unemployed">Unemployed</SelectItem>
                            <SelectItem value="retired">Retired</SelectItem>
                            <SelectItem value="student">Student</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={() => setApplicationOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={applyMutation.isPending}>
                      Submit Application
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="active" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="active">Active Loans</TabsTrigger>
            <TabsTrigger value="calculator">Loan Calculator</TabsTrigger>
            <TabsTrigger value="history">Loan History</TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-4">
            {loans && loans.length > 0 ? (
              <div className="grid gap-4">
                {loans.filter((loan: any) => loan.status === 'active').map((loan: any) => (
                  <Card key={loan.id}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          {getLoanIcon(loan.loanType)}
                          {loan.loanType.charAt(0).toUpperCase() + loan.loanType.slice(1)} Loan
                        </span>
                        {getStatusBadge(loan.status)}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Original Amount</p>
                          <p className="text-lg font-semibold">${parseFloat(loan.amount).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Remaining Balance</p>
                          <p className="text-lg font-semibold">${parseFloat(loan.remainingBalance).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Monthly Payment</p>
                          <p className="text-lg font-semibold">${parseFloat(loan.monthlyPayment).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Interest Rate</p>
                          <p className="text-lg font-semibold">{parseFloat(loan.interestRate).toFixed(2)}%</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span>{((parseFloat(loan.amount) - parseFloat(loan.remainingBalance)) / parseFloat(loan.amount) * 100).toFixed(1)}% paid</span>
                        </div>
                        <Progress 
                          value={(parseFloat(loan.amount) - parseFloat(loan.remainingBalance)) / parseFloat(loan.amount) * 100} 
                          className="h-2"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            Next payment: {loan.nextPaymentDate ? new Date(loan.nextPaymentDate).toLocaleDateString() : 'Not scheduled'}
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">View Details</Button>
                          <Button 
                            size="sm"
                            onClick={() => {
                              const amount = prompt("Enter payment amount:");
                              if (amount) {
                                paymentMutation.mutate({ loanId: loan.id, amount });
                              }
                            }}
                          >
                            Make Payment
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Calculator className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Active Loans</h3>
                  <p className="text-muted-foreground mb-4">You don't have any active loans</p>
                  <Button onClick={() => setApplicationOpen(true)}>Apply for Your First Loan</Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="calculator" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  Loan Calculator
                </CardTitle>
                <CardDescription>
                  Calculate your potential loan payments and terms
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="calc-amount">Loan Amount</Label>
                      <Input id="calc-amount" placeholder="50000" />
                    </div>
                    <div>
                      <Label htmlFor="calc-rate">Interest Rate (%)</Label>
                      <Input id="calc-rate" placeholder="5.5" />
                    </div>
                    <div>
                      <Label htmlFor="calc-term">Loan Term (Years)</Label>
                      <Input id="calc-term" placeholder="5" />
                    </div>
                    <Button className="w-full">Calculate Payment</Button>
                  </div>
                  <div className="space-y-4">
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground">Monthly Payment</p>
                          <p className="text-3xl font-bold">$943.56</p>
                        </div>
                      </CardContent>
                    </Card>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-sm text-muted-foreground">Total Interest</p>
                        <p className="text-lg font-semibold">$6,613.60</p>
                      </div>
                      <div className="text-center p-4 border rounded-lg">
                        <p className="text-sm text-muted-foreground">Total Amount</p>
                        <p className="text-lg font-semibold">$56,613.60</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            {loans && loans.length > 0 ? (
              <div className="space-y-4">
                {loans.map((loan: any) => (
                  <Card key={loan.id}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          {getLoanIcon(loan.loanType)}
                          {loan.loanType.charAt(0).toUpperCase() + loan.loanType.slice(1)} Loan
                        </span>
                        {getStatusBadge(loan.status)}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Application Date</p>
                          <p className="font-medium">{new Date(loan.applicationDate).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Amount</p>
                          <p className="font-medium">${parseFloat(loan.amount).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Term</p>
                          <p className="font-medium">{loan.termMonths} months</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Interest Rate</p>
                          <p className="font-medium">{parseFloat(loan.interestRate).toFixed(2)}%</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-muted-foreground">No loan history available</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}