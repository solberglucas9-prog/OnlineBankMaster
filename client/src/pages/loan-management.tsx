import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { CreditCard, DollarSign, Calendar, TrendingUp, Calculator } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const loanApplicationSchema = z.object({
  loanType: z.string().min(1, "Loan type is required"),
  amount: z.string().min(1, "Amount is required"),
  term: z.string().min(1, "Term is required"),
  purpose: z.string().min(10, "Please provide more details about the loan purpose"),
  annualIncome: z.string().min(1, "Annual income is required"),
  employmentStatus: z.string().min(1, "Employment status is required"),
  creditScore: z.string().optional(),
});

type LoanApplicationData = z.infer<typeof loanApplicationSchema>;

interface Loan {
  id: number;
  loanType: string;
  amount: string;
  term: string;
  interestRate: string;
  monthlyPayment: string;
  remainingBalance: string;
  status: string;
  nextPaymentDate: string;
  createdAt: string;
}

interface LoanCalculation {
  monthlyPayment: number;
  totalInterest: number;
  totalAmount: number;
  paymentSchedule: Array<{
    month: number;
    payment: number;
    principal: number;
    interest: number;
    balance: number;
  }>;
}

export default function LoanManagement() {
  const { toast } = useToast();
  const [showApplication, setShowApplication] = useState(false);
  const [calculatorData, setCalculatorData] = useState({
    amount: '',
    rate: '',
    term: ''
  });

  const form = useForm<LoanApplicationData>({
    resolver: zodResolver(loanApplicationSchema),
    defaultValues: {
      loanType: "",
      amount: "",
      term: "",
      purpose: "",
      annualIncome: "",
      employmentStatus: "",
      creditScore: "",
    },
  });

  const { data: loans, isLoading } = useQuery<Loan[]>({
    queryKey: ["/api/loans"],
  });

  const { data: loanCalculation } = useQuery<LoanCalculation>({
    queryKey: ["/api/loans/calculate", calculatorData],
    enabled: !!(calculatorData.amount && calculatorData.rate && calculatorData.term),
  });

  const loanApplicationMutation = useMutation({
    mutationFn: (data: LoanApplicationData) =>
      apiRequest("/api/loans/apply", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/loans"] });
      setShowApplication(false);
      form.reset();
      toast({
        title: "Success",
        description: "Loan application submitted successfully",
      });
    },
  });

  const onSubmit = (data: LoanApplicationData) => {
    loanApplicationMutation.mutate(data);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved': return "bg-green-100 text-green-800";
      case 'pending': return "bg-yellow-100 text-yellow-800";
      case 'rejected': return "bg-red-100 text-red-800";
      case 'active': return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading loan management...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Loan Management</h1>
          <p className="text-gray-600">Apply for loans and manage existing ones</p>
        </div>
        <Dialog open={showApplication} onOpenChange={setShowApplication}>
          <DialogTrigger asChild>
            <Button>Apply for Loan</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Loan Application</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="loanType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Loan Type</FormLabel>
                        <Select onValueChange={field.onChange}>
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
                          <Input placeholder="$50,000" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="term"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Term (months)</FormLabel>
                        <FormControl>
                          <Input placeholder="36" {...field} />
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
                          <Input placeholder="$75,000" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="employmentStatus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Employment Status</FormLabel>
                      <Select onValueChange={field.onChange}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select employment status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="employed">Employed</SelectItem>
                          <SelectItem value="self-employed">Self-employed</SelectItem>
                          <SelectItem value="unemployed">Unemployed</SelectItem>
                          <SelectItem value="retired">Retired</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="purpose"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Loan Purpose</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Describe the purpose of this loan..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setShowApplication(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loanApplicationMutation.isPending}>
                    Submit Application
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Loan Calculator */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calculator className="h-5 w-5 mr-2" />
            Loan Calculator
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <Label htmlFor="calc-amount">Loan Amount</Label>
              <Input
                id="calc-amount"
                placeholder="$50,000"
                value={calculatorData.amount}
                onChange={(e) => setCalculatorData(prev => ({ ...prev, amount: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="calc-rate">Interest Rate (%)</Label>
              <Input
                id="calc-rate"
                placeholder="5.5"
                value={calculatorData.rate}
                onChange={(e) => setCalculatorData(prev => ({ ...prev, rate: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="calc-term">Term (months)</Label>
              <Input
                id="calc-term"
                placeholder="36"
                value={calculatorData.term}
                onChange={(e) => setCalculatorData(prev => ({ ...prev, term: e.target.value }))}
              />
            </div>
          </div>
          {loanCalculation && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div className="text-center">
                <p className="text-sm text-gray-600">Monthly Payment</p>
                <p className="text-2xl font-bold text-blue-600">
                  ${loanCalculation.monthlyPayment.toFixed(2)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Total Interest</p>
                <p className="text-2xl font-bold text-orange-600">
                  ${loanCalculation.totalInterest.toFixed(2)}
                </p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Total Amount</p>
                <p className="text-2xl font-bold text-green-600">
                  ${loanCalculation.totalAmount.toFixed(2)}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Active Loans */}
      <div className="space-y-6">
        {loans && loans.length > 0 ? (
          <>
            <h2 className="text-2xl font-bold text-gray-900">Your Loans</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {loans.map((loan) => (
                <Card key={loan.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="flex items-center">
                        <CreditCard className="h-5 w-5 mr-2" />
                        {loan.loanType.charAt(0).toUpperCase() + loan.loanType.slice(1)} Loan
                      </CardTitle>
                      <Badge className={getStatusColor(loan.status)}>
                        {loan.status.toUpperCase()}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Loan Amount</p>
                        <p className="font-semibold">${parseFloat(loan.amount).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Monthly Payment</p>
                        <p className="font-semibold">${parseFloat(loan.monthlyPayment).toLocaleString()}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Interest Rate</p>
                        <p className="font-semibold">{loan.interestRate}%</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Remaining Balance</p>
                        <p className="font-semibold">${parseFloat(loan.remainingBalance).toLocaleString()}</p>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Progress</span>
                        <span>
                          {(((parseFloat(loan.amount) - parseFloat(loan.remainingBalance)) / parseFloat(loan.amount)) * 100).toFixed(1)}%
                        </span>
                      </div>
                      <Progress 
                        value={((parseFloat(loan.amount) - parseFloat(loan.remainingBalance)) / parseFloat(loan.amount)) * 100} 
                      />
                    </div>

                    {loan.status === 'active' && (
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Calendar className="h-4 w-4" />
                        <span>Next Payment: {new Date(loan.nextPaymentDate).toLocaleDateString()}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Loans Yet</h3>
              <p className="text-gray-600 mb-4">Apply for your first loan to get started</p>
              <Button onClick={() => setShowApplication(true)}>Apply for Loan</Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}