import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Navigation } from "@/components/layout/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { generateStatementPDF } from "@/lib/pdf";
import { FileText, Download, Calendar } from "lucide-react";
import { formatCurrency, formatAccountNumber } from "@/lib/auth";

export default function Statements() {
  const { toast } = useToast();
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const { data: accounts = [] } = useQuery<any>({
    queryKey: ["/api/accounts"],
  });

  const generateStatementMutation = useMutation({
    mutationFn: async ({ accountId, startDate, endDate }: { 
      accountId: string; 
      startDate: string; 
      endDate: string; 
    }) => {
      const response = await apiRequest("GET", `/api/statements/${accountId}?startDate=${startDate}&endDate=${endDate}`);
      return response.json();
    },
    onSuccess: (data) => {
      generateStatementPDF(data);
      toast({
        title: "Statement Generated",
        description: "Your statement has been downloaded successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleGenerateStatement = () => {
    if (!selectedAccountId || !startDate || !endDate) {
      toast({
        title: "Missing Information",
        description: "Please select an account and date range.",
        variant: "destructive",
      });
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      toast({
        title: "Invalid Date Range",
        description: "Start date must be before end date.",
        variant: "destructive",
      });
      return;
    }

    generateStatementMutation.mutate({
      accountId: selectedAccountId,
      startDate,
      endDate,
    });
  };

  // Set default date range (last 30 days)
  const setDefaultDateRange = () => {
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(today.getDate() - 30);
    
    setEndDate(today.toISOString().split('T')[0]);
    setStartDate(thirtyDaysAgo.toISOString().split('T')[0]);
  };

  // Set date range for last 3 months
  const setThreeMonthRange = () => {
    const today = new Date();
    const threeMonthsAgo = new Date(today);
    threeMonthsAgo.setMonth(today.getMonth() - 3);
    
    setEndDate(today.toISOString().split('T')[0]);
    setStartDate(threeMonthsAgo.toISOString().split('T')[0]);
  };

  // Set date range for last 6 months
  const setSixMonthRange = () => {
    const today = new Date();
    const sixMonthsAgo = new Date(today);
    sixMonthsAgo.setMonth(today.getMonth() - 6);
    
    setEndDate(today.toISOString().split('T')[0]);
    setStartDate(sixMonthsAgo.toISOString().split('T')[0]);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Account Statements</h1>
          <p className="text-gray-600 mt-2">Generate and download your account statements</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Statement Generator */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="h-5 w-5 mr-2 text-bank-primary" />
                  Generate Statement
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="account" className="text-sm font-medium text-gray-700">
                    Select Account
                  </Label>
                  <Select value={selectedAccountId} onValueChange={setSelectedAccountId}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Choose an account" />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts.map((account: any) => (
                        <SelectItem key={account.id} value={account.id.toString()}>
                          {account.accountName} - {formatAccountNumber(account.accountNumber)} 
                          ({formatCurrency(account.balance)})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startDate" className="text-sm font-medium text-gray-700">
                      Start Date
                    </Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="endDate" className="text-sm font-medium text-gray-700">
                      End Date
                    </Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={setDefaultDateRange}
                    className="text-xs"
                  >
                    Last 30 Days
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={setThreeMonthRange}
                    className="text-xs"
                  >
                    Last 3 Months
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={setSixMonthRange}
                    className="text-xs"
                  >
                    Last 6 Months
                  </Button>
                </div>

                <Button
                  onClick={handleGenerateStatement}
                  disabled={generateStatementMutation.isPending}
                  className="w-full bg-bank-primary hover:bg-blue-700"
                >
                  {generateStatementMutation.isPending ? (
                    "Generating..."
                  ) : (
                    <>
                      <Download className="h-4 w-4 mr-2" />
                      Generate & Download Statement
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Information Sidebar */}
          <div className="space-y-6">
            {/* Statement Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Statement Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-3">
                  <Calendar className="h-5 w-5 text-bank-primary mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Available Formats</p>
                    <p className="text-xs text-gray-600">HTML download format</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <FileText className="h-5 w-5 text-bank-primary mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Statement Contents</p>
                    <p className="text-xs text-gray-600">
                      Account details, transaction history, and balances
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Download className="h-5 w-5 text-bank-primary mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">Instant Download</p>
                    <p className="text-xs text-gray-600">
                      Statements are generated and downloaded immediately
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Account Summary */}
            {accounts.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Your Accounts</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {accounts.map((account: any) => (
                      <div
                        key={account.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                          selectedAccountId === account.id.toString()
                            ? 'border-bank-primary bg-blue-50'
                            : 'border-gray-200 hover:bg-gray-50'
                        }`}
                        onClick={() => setSelectedAccountId(account.id.toString())}
                      >
                        <p className="font-medium text-gray-900 text-sm">
                          {account.accountName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatAccountNumber(account.accountNumber)}
                        </p>
                        <p className="text-xs font-medium text-gray-700">
                          {formatCurrency(account.balance)}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Help Section */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Need Help?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">How to Generate Statements</h4>
                <p className="text-sm text-gray-600">
                  Select your account, choose a date range, and click generate to download your statement.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Statement Contents</h4>
                <p className="text-sm text-gray-600">
                  Your statements include all transactions, account balances, and account information for the selected period.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Security & Privacy</h4>
                <p className="text-sm text-gray-600">
                  All statements are generated securely and contain your authentic banking data. Keep downloaded files secure.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
