import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Navigation } from "@/components/layout/navigation";
import { MobileDashboard } from "@/components/mobile/mobile-dashboard";
import { MobileBottomNav } from "@/components/mobile/mobile-bottom-nav";
import { TransferModal } from "@/components/modals/transfer-modal";
import { BillPaymentModal } from "@/components/modals/bill-payment-modal";
import { ProfileModal } from "@/components/modals/profile-modal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeftRight,
  FileText,
  CreditCard,
  Settings,
  PiggyBank,
  Wallet,
  TrendingUp,
  TrendingDown,
  Shield,
  AlertTriangle,
} from "lucide-react";
import { formatCurrency, formatAccountNumber, formatDateTime } from "@/lib/auth";

export default function Dashboard() {
  const { user } = useAuth();
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isBillPayModalOpen, setIsBillPayModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const { data: accounts = [] } = useQuery({
    queryKey: ["/api/accounts"],
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ["/api/transactions"],
  });

  const totalBalance = accounts.reduce((sum, account) => sum + parseFloat(account.balance), 0);

  const quickActions = [
    {
      icon: ArrowLeftRight,
      title: "Transfer Money",
      description: "Quick transfer",
      onClick: () => setIsTransferModalOpen(true),
    },
    {
      icon: CreditCard,
      title: "Pay Bills",
      description: "Manage payments",
      onClick: () => setIsBillPayModalOpen(true),
    },
    {
      icon: FileText,
      title: "Statements",
      description: "Download PDF",
      href: "/statements",
    },
    {
      icon: Settings,
      title: "Settings",
      description: "Account settings",
      onClick: () => setIsProfileModalOpen(true),
    },
  ];

  if (!user) return null;

  return (
    <>
      {/* Mobile View */}
      <div className="md:hidden">
        <Navigation />
        <MobileDashboard />
        <MobileBottomNav />
      </div>

      {/* Desktop View */}
      <div className="hidden md:block min-h-screen bg-gray-50">
        <Navigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-bank-primary to-blue-600 rounded-lg shadow-lg p-6 text-white mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Welcome back, {user.firstName}!</h1>
              <p className="text-blue-100 mt-1">Here's your account overview for today</p>
            </div>
            <div className="text-right">
              <p className="text-blue-100 text-sm">Total Balance</p>
              <p className="text-3xl font-bold">{formatCurrency(totalBalance)}</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {quickActions.map((action, index) => {
            const ActionComponent = action.href ? Link : 'button';
            const actionProps = action.href 
              ? { href: action.href }
              : { onClick: action.onClick };

            return (
              <ActionComponent key={index} {...actionProps}>
                <Card className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-4 text-center">
                    <action.icon className="text-bank-primary text-2xl mb-2 mx-auto" />
                    <p className="font-medium text-gray-900">{action.title}</p>
                    <p className="text-sm text-gray-500">{action.description}</p>
                  </CardContent>
                </Card>
              </ActionComponent>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Account Summary */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Account Summary</h2>
                
                <div className="space-y-4">
                  {accounts.map((account) => (
                    <div
                      key={account.id}
                      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="w-12 h-12 bg-bank-primary rounded-full flex items-center justify-center mr-4">
                            {account.accountType === 'savings' ? (
                              <Wallet className="text-white" />
                            ) : (
                              <PiggyBank className="text-white" />
                            )}
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900">{account.accountName}</h3>
                            <p className="text-sm text-gray-500">
                              {formatAccountNumber(account.accountNumber)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-semibold text-gray-900">
                            {formatCurrency(account.balance)}
                          </p>
                          <p className="text-sm text-gray-500">Available</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <Link href="/accounts">
                  <Button variant="ghost" className="w-full mt-4 text-bank-primary font-medium text-sm hover:text-blue-700">
                    View All Accounts →
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Transaction History */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Recent Transactions</h2>
                  <div className="flex space-x-2">
                    <Input
                      type="text"
                      placeholder="Search transactions..."
                      className="w-48"
                    />
                    <Select>
                      <SelectTrigger className="w-32">
                        <SelectValue placeholder="All Types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="deposit">Deposits</SelectItem>
                        <SelectItem value="withdrawal">Withdrawals</SelectItem>
                        <SelectItem value="transfer">Transfers</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Description
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Type
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Amount
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {transactions.slice(0, 5).map((transaction) => (
                        <tr key={transaction.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatDateTime(transaction.createdAt!)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {transaction.description}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              transaction.type === 'transfer' ? 'bg-blue-100 text-blue-800' :
                              parseFloat(transaction.amount) > 0 ? 'bg-green-100 text-green-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {transaction.type}
                            </span>
                          </td>
                          <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${
                            parseFloat(transaction.amount) > 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {parseFloat(transaction.amount) > 0 ? '+' : ''}{formatCurrency(transaction.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {transactions.length > 5 && (
                  <div className="mt-4 flex items-center justify-between">
                    <p className="text-sm text-gray-700">
                      Showing 1 to 5 of {transactions.length} results
                    </p>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">Previous</Button>
                      <Button variant="outline" size="sm">Next</Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Security Center */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Security Center</h3>
                <div className="space-y-3">
                  <div className="flex items-center p-3 bg-green-50 rounded-lg">
                    <Shield className="text-bank-success mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Account Secure</p>
                      <p className="text-xs text-gray-600">Last security check: Today</p>
                    </div>
                  </div>
                  <div className="flex items-center p-3 bg-yellow-50 rounded-lg">
                    <AlertTriangle className="text-bank-warning mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">Update Password</p>
                      <p className="text-xs text-gray-600">Password expires in 30 days</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Market Updates */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Market Updates</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">S&P 500</span>
                    <div className="flex items-center">
                      <span className="text-sm font-medium">4,719.55</span>
                      <TrendingUp className="h-4 w-4 text-green-600 ml-1" />
                      <span className="text-xs text-green-600 ml-1">+0.8%</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">NASDAQ</span>
                    <div className="flex items-center">
                      <span className="text-sm font-medium">14,843.77</span>
                      <TrendingDown className="h-4 w-4 text-red-600 ml-1" />
                      <span className="text-xs text-red-600 ml-1">-0.3%</span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">USD/EUR</span>
                    <div className="flex items-center">
                      <span className="text-sm font-medium">1.0842</span>
                      <TrendingUp className="h-4 w-4 text-green-600 ml-1" />
                      <span className="text-xs text-green-600 ml-1">+0.2%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Modals */}
      <TransferModal
        open={isTransferModalOpen}
        onOpenChange={setIsTransferModalOpen}
      />
      <BillPaymentModal
        open={isBillPayModalOpen}
        onOpenChange={setIsBillPayModalOpen}
      />
      <ProfileModal
        open={isProfileModalOpen}
        onOpenChange={setIsProfileModalOpen}
      />
      </div>

      {/* Modals for Mobile */}
      <TransferModal
        open={isTransferModalOpen}
        onOpenChange={setIsTransferModalOpen}
      />
      <BillPaymentModal
        open={isBillPayModalOpen}
        onOpenChange={setIsBillPayModalOpen}
      />
      <ProfileModal
        open={isProfileModalOpen}
        onOpenChange={setIsProfileModalOpen}
      />
    </>
  );
}
