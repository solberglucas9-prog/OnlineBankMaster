import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Navigation } from "@/components/layout/navigation";
import { MobileBottomNav } from "@/components/mobile/mobile-bottom-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  Calculator,
  CreditCard, 
  Home,
  Car,
  Building,
  Calendar,
  DollarSign,
  TrendingUp,
  CheckCircle,
  Clock,
  AlertTriangle,
  FileText,
  Download,
  PlusCircle,
  BarChart3,
  Target,
  Zap
} from "lucide-react";

const loanApplicationSchema = z.object({
  loanType: z.string().min(1, "Loan type is required"),
  amount: z.string().min(1, "Amount is required"),
  termMonths: z.string().min(1, "Term is required"),
  purpose: z.string().min(10, "Please provide more details"),
  annualIncome: z.string().min(1, "Annual income is required"),
  employmentStatus: z.string().min(1, "Employment status is required"),
  creditScore: z.string().optional(),
  collateral: z.string().optional(),
  monthlyExpenses: z.string().optional(),
});

interface Loan {
  id: number;
  loanType: string;
  amount: number;
  termMonths: number;
  interestRate: number;
  monthlyPayment: number;
  remainingBalance: number;
  paidAmount: number;
  status: 'active' | 'pending' | 'paid' | 'defaulted';
  nextPaymentDate: string;
  originationDate: string;
  purpose: string;
}

interface LoanPayment {
  id: number;
  loanId: number;
  amount: number;
  paymentDate: string;
  principal: number;
  interest: number;
  remainingBalance: number;
  status: 'completed' | 'pending' | 'failed';
}

export default function EnhancedLoanManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [applicationOpen, setApplicationOpen] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [calculatorValues, setCalculatorValues] = useState({
    amount: 25000,
    term: 60,
    rate: 7.5
  });

  const form = useForm<z.infer<typeof loanApplicationSchema>>({
    resolver: zodResolver(loanApplicationSchema),
    defaultValues: {
      loanType: "",
      amount: "",
      termMonths: "",
      purpose: "",
      annualIncome: "",
      employmentStatus: "",
      creditScore: "",
      collateral: "",
      monthlyExpenses: "",
    },
  });

  // Mock data - replace with real API calls
  const mockLoans: Loan[] = [
    {
      id: 1,
      loanType: "Personal Loan",
      amount: 15000,
      termMonths: 36,
      interestRate: 8.5,
      monthlyPayment: 475.32,
      remainingBalance: 8250,
      paidAmount: 6750,
      status: 'active',
      nextPaymentDate: '2024-07-15',
      originationDate: '2023-01-15',
      purpose: 'Home improvement'
    },
    {
      id: 2,
      loanType: "Auto Loan",
      amount: 28000,
      termMonths: 60,
      interestRate: 6.2,
      monthlyPayment: 542.18,
      remainingBalance: 22400,
      paidAmount: 5600,
      status: 'active',
      nextPaymentDate: '2024-07-20',
      originationDate: '2023-06-20',
      purpose: 'Vehicle purchase'
    },
    {
      id: 3,
      loanType: "Business Loan",
      amount: 50000,
      termMonths: 84,
      interestRate: 9.8,
      monthlyPayment: 728.45,
      remainingBalance: 0,
      paidAmount: 50000,
      status: 'paid',
      nextPaymentDate: '',
      originationDate: '2021-03-10',
      purpose: 'Business expansion'
    }
  ];

  const mockPayments: LoanPayment[] = [
    {
      id: 1,
      loanId: 1,
      amount: 475.32,
      paymentDate: '2024-06-15',
      principal: 312.45,
      interest: 162.87,
      remainingBalance: 8250,
      status: 'completed'
    },
    {
      id: 2,
      loanId: 1,
      amount: 475.32,
      paymentDate: '2024-07-15',
      principal: 318.22,
      interest: 157.10,
      remainingBalance: 7931.78,
      status: 'pending'
    }
  ];

  const { data: loans = mockLoans } = useQuery({
    queryKey: ["/api/loans"],
    enabled: !!user,
  });

  const { data: payments = mockPayments } = useQuery({
    queryKey: ["/api/loan-payments", selectedLoan?.id],
    enabled: !!user && !!selectedLoan,
  });

  const applyForLoanMutation = useMutation({
    mutationFn: async (data: z.infer<typeof loanApplicationSchema>) => {
      return await apiRequest("/api/loans/apply", "POST", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/loans"] });
      toast({ title: "Loan application submitted successfully!" });
      setApplicationOpen(false);
      form.reset();
    },
    onError: () => {
      toast({ 
        title: "Application failed", 
        description: "Please try again later",
        variant: "destructive" 
      });
    },
  });

  const makePaymentMutation = useMutation({
    mutationFn: async ({ loanId, amount }: { loanId: number; amount: number }) => {
      return await apiRequest(`/api/loans/${loanId}/payment`, "POST", { amount });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/loans"] });
      queryClient.invalidateQueries({ queryKey: ["/api/loan-payments"] });
      toast({ title: "Payment processed successfully!" });
    },
  });

  // Loan calculator functions
  const calculateMonthlyPayment = (principal: number, rate: number, termMonths: number) => {
    const monthlyRate = rate / 100 / 12;
    const payment = principal * (monthlyRate * Math.pow(1 + monthlyRate, termMonths)) / 
                   (Math.pow(1 + monthlyRate, termMonths) - 1);
    return payment;
  };

  const monthlyPayment = calculateMonthlyPayment(calculatorValues.amount, calculatorValues.rate, calculatorValues.term);
  const totalPayment = monthlyPayment * calculatorValues.term;
  const totalInterest = totalPayment - calculatorValues.amount;

  const getLoanIcon = (loanType: string) => {
    switch (loanType.toLowerCase()) {
      case 'auto loan':
      case 'vehicle loan':
        return Car;
      case 'home loan':
      case 'mortgage':
        return Home;
      case 'business loan':
        return Building;
      default:
        return CreditCard;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'paid':
        return 'bg-blue-100 text-blue-800';
      case 'defaulted':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Loan Management</h1>
            <p className="text-gray-600 mt-1">Manage your loans, payments, and applications</p>
          </div>
          
          <Dialog open={applicationOpen} onOpenChange={setApplicationOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center space-x-2 mt-4 sm:mt-0">
                <PlusCircle className="h-5 w-5" />
                <span>Apply for Loan</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Loan Application</DialogTitle>
                <DialogDescription>
                  Fill out the form below to apply for a loan
                </DialogDescription>
              </DialogHeader>
              
              <Form {...form}>
                <form onSubmit={form.handleSubmit((data) => applyForLoanMutation.mutate(data))} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                              <SelectItem value="student">Student Loan</SelectItem>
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
                          <FormLabel>Loan Amount ($)</FormLabel>
                          <FormControl>
                            <Input placeholder="50000" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="termMonths"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Term (months)</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select term" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="12">12 months</SelectItem>
                              <SelectItem value="24">24 months</SelectItem>
                              <SelectItem value="36">36 months</SelectItem>
                              <SelectItem value="48">48 months</SelectItem>
                              <SelectItem value="60">60 months</SelectItem>
                              <SelectItem value="84">84 months</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="annualIncome"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Annual Income ($)</FormLabel>
                          <FormControl>
                            <Input placeholder="75000" {...field} />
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
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="employed">Employed Full-time</SelectItem>
                              <SelectItem value="part-time">Employed Part-time</SelectItem>
                              <SelectItem value="self-employed">Self-employed</SelectItem>
                              <SelectItem value="retired">Retired</SelectItem>
                              <SelectItem value="student">Student</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="creditScore"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Credit Score (optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="750" {...field} />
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
                        <FormLabel>Purpose of Loan</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe the purpose of your loan..."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end space-x-3">
                    <Button 
                      type="button" 
                      variant="outline"
                      onClick={() => setApplicationOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={applyForLoanMutation.isPending}
                    >
                      {applyForLoanMutation.isPending ? "Submitting..." : "Submit Application"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Loan Balance</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${(loans as Loan[]).reduce((sum, loan) => sum + loan.remainingBalance, 0).toLocaleString()}
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Monthly Payments</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${(loans as Loan[]).filter(l => l.status === 'active').reduce((sum, loan) => sum + loan.monthlyPayment, 0).toLocaleString()}
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Loans</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {(loans as Loan[]).filter(l => l.status === 'active').length}
                  </p>
                </div>
                <FileText className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Paid Off Loans</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {(loans as Loan[]).filter(l => l.status === 'paid').length}
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="payments">Payment History</TabsTrigger>
            <TabsTrigger value="calculator">Loan Calculator</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {(loans as Loan[]).map((loan) => {
                const LoanIcon = getLoanIcon(loan.loanType);
                const progress = ((loan.amount - loan.remainingBalance) / loan.amount) * 100;

                return (
                  <motion.div
                    key={loan.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="cursor-pointer"
                    onClick={() => setSelectedLoan(loan)}
                  >
                    <Card className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <LoanIcon className="h-6 w-6 text-blue-600" />
                            <div>
                              <CardTitle className="text-lg">{loan.loanType}</CardTitle>
                              <p className="text-sm text-gray-600">{loan.purpose}</p>
                            </div>
                          </div>
                          <Badge className={getStatusColor(loan.status)}>
                            {loan.status.charAt(0).toUpperCase() + loan.status.slice(1)}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex justify-between text-sm">
                            <span>Original Amount:</span>
                            <span className="font-medium">${loan.amount.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Remaining Balance:</span>
                            <span className="font-medium">${loan.remainingBalance.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Monthly Payment:</span>
                            <span className="font-medium">${loan.monthlyPayment.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Interest Rate:</span>
                            <span className="font-medium">{loan.interestRate}%</span>
                          </div>
                          
                          {/* Progress Bar */}
                          <div className="space-y-2">
                            <div className="flex justify-between text-xs text-gray-600">
                              <span>Progress</span>
                              <span>{progress.toFixed(1)}%</span>
                            </div>
                            <Progress value={progress} className="h-2" />
                          </div>

                          {loan.status === 'active' && (
                            <div className="flex justify-between text-sm">
                              <span>Next Payment:</span>
                              <span className="font-medium">{new Date(loan.nextPaymentDate).toLocaleDateString()}</span>
                            </div>
                          )}

                          {loan.status === 'active' && (
                            <Button
                              className="w-full mt-4"
                              onClick={(e) => {
                                e.stopPropagation();
                                makePaymentMutation.mutate({ 
                                  loanId: loan.id, 
                                  amount: loan.monthlyPayment 
                                });
                              }}
                              disabled={makePaymentMutation.isPending}
                            >
                              Make Payment (${loan.monthlyPayment.toLocaleString()})
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="payments" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Payment History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4">Date</th>
                        <th className="text-left py-3 px-4">Loan</th>
                        <th className="text-left py-3 px-4">Amount</th>
                        <th className="text-left py-3 px-4">Principal</th>
                        <th className="text-left py-3 px-4">Interest</th>
                        <th className="text-left py-3 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(payments as LoanPayment[]).map((payment) => (
                        <tr key={payment.id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4">
                            {new Date(payment.paymentDate).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4">
                            {(loans as Loan[]).find(l => l.id === payment.loanId)?.loanType}
                          </td>
                          <td className="py-3 px-4 font-medium">
                            ${payment.amount.toLocaleString()}
                          </td>
                          <td className="py-3 px-4">
                            ${payment.principal.toLocaleString()}
                          </td>
                          <td className="py-3 px-4">
                            ${payment.interest.toLocaleString()}
                          </td>
                          <td className="py-3 px-4">
                            <Badge className={getStatusColor(payment.status)}>
                              {payment.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="calculator" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calculator className="h-5 w-5" />
                  <span>Loan Calculator</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label>Loan Amount: ${calculatorValues.amount.toLocaleString()}</Label>
                    <Slider
                      value={[calculatorValues.amount]}
                      onValueChange={([value]) => setCalculatorValues({...calculatorValues, amount: value})}
                      max={200000}
                      min={1000}
                      step={1000}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Term: {calculatorValues.term} months</Label>
                    <Slider
                      value={[calculatorValues.term]}
                      onValueChange={([value]) => setCalculatorValues({...calculatorValues, term: value})}
                      max={84}
                      min={12}
                      step={12}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Interest Rate: {calculatorValues.rate}%</Label>
                    <Slider
                      value={[calculatorValues.rate]}
                      onValueChange={([value]) => setCalculatorValues({...calculatorValues, rate: value})}
                      max={25}
                      min={1}
                      step={0.1}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-sm text-gray-600">Monthly Payment</p>
                    <p className="text-2xl font-bold text-blue-600">
                      ${monthlyPayment.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </p>
                  </div>

                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <p className="text-sm text-gray-600">Total Payment</p>
                    <p className="text-2xl font-bold text-green-600">
                      ${totalPayment.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </p>
                  </div>

                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <p className="text-sm text-gray-600">Total Interest</p>
                    <p className="text-2xl font-bold text-orange-600">
                      ${totalInterest.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Loan Documents</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(loans as Loan[]).map((loan) => (
                    <div key={loan.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <FileText className="h-6 w-6 text-gray-400" />
                        <div>
                          <p className="font-medium">{loan.loanType} Agreement</p>
                          <p className="text-sm text-gray-600">
                            Originated: {new Date(loan.originationDate).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Download
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      <MobileBottomNav />
    </div>
  );
}