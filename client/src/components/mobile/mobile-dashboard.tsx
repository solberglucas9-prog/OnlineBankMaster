import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  CreditCard, 
  Send, 
  Receipt, 
  Smartphone, 
  Eye, 
  EyeOff,
  TrendingUp,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
  Plus
} from "lucide-react";
import { formatCurrency } from "@/lib/auth";
import type { Account, Transaction } from "@shared/schema";

export function MobileDashboard() {
  const [, setLocation] = useLocation();
  const [showBalance, setShowBalance] = useState(true);

  const { data: accounts = [] } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const totalBalance = accounts.reduce((sum, account) => sum + parseFloat(account.balance), 0);
  const recentTransactions = transactions.slice(0, 5);

  const quickActions = [
    {
      label: "Transfer",
      icon: Send,
      action: () => setLocation("/transfers"),
      color: "bg-blue-500"
    },
    {
      label: "Pay Bills",
      icon: Receipt,
      action: () => setLocation("/bills"),
      color: "bg-green-500"
    },
    {
      label: "Deposit",
      icon: Plus,
      action: () => alert("Mobile deposit coming soon!"),
      color: "bg-purple-500"
    },
    {
      label: "ATM Locator",
      icon: Smartphone,
      action: () => alert("ATM locator feature coming soon!"),
      color: "bg-orange-500"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Balance Overview Card */}
      <Card className="mx-4 mt-4 bg-gradient-to-r from-blue-600 to-blue-800 text-white border-none">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-medium">Total Balance</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowBalance(!showBalance)}
              className="text-white hover:bg-white/20"
            >
              {showBalance ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold mb-2">
            {showBalance ? formatCurrency(totalBalance) : "****"}
          </div>
          <div className="flex items-center text-sm opacity-90">
            <TrendingUp className="h-4 w-4 mr-1" />
            <span>+2.5% from last month</span>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="px-4 mt-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-4">
          {quickActions.map((action, index) => {
            const IconComponent = action.icon;
            return (
              <Button
                key={index}
                variant="outline"
                className="h-20 flex-col space-y-2 bg-white hover:bg-gray-50 border-gray-200"
                onClick={action.action}
              >
                <div className={`w-8 h-8 ${action.color} rounded-full flex items-center justify-center`}>
                  <IconComponent className="h-4 w-4 text-white" />
                </div>
                <span className="text-sm font-medium">{action.label}</span>
              </Button>
            );
          })}
        </div>
      </div>

      {/* Account Summary */}
      <div className="px-4 mt-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">My Accounts</h2>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setLocation("/accounts")}
            className="text-blue-600"
          >
            View All
          </Button>
        </div>
        <div className="space-y-3">
          {accounts.slice(0, 3).map((account) => (
            <Card key={account.id} className="bg-white">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <CreditCard className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{account.accountName}</p>
                      <p className="text-sm text-gray-500">****{account.accountNumber.slice(-4)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {showBalance ? formatCurrency(account.balance) : "****"}
                    </p>
                    <Badge 
                      variant={account.isActive ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {account.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="px-4 mt-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setLocation("/statements")}
            className="text-blue-600"
          >
            View All
          </Button>
        </div>
        <div className="space-y-3">
          {recentTransactions.map((transaction) => (
            <Card key={transaction.id} className="bg-white">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      transaction.type === 'credit' ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      {transaction.type === 'credit' ? (
                        <ArrowDownRight className="h-4 w-4 text-green-600" />
                      ) : (
                        <ArrowUpRight className="h-4 w-4 text-red-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{transaction.description}</p>
                      <p className="text-sm text-gray-500">
                        {transaction.createdAt ? new Date(transaction.createdAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${
                      transaction.type === 'credit' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.type === 'credit' ? '+' : '-'}{formatCurrency(transaction.amount)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Financial Insights */}
      <div className="px-4 mt-6 pb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Financial Insights</h2>
        <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Monthly Spending</p>
                <p className="text-2xl font-bold">$1,247.89</p>
                <p className="text-sm opacity-90">15% less than last month</p>
              </div>
              <DollarSign className="h-8 w-8 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}