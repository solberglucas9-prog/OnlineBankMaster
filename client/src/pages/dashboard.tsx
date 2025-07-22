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
import { ZelleDepositModal } from "@/components/modals/zelle-deposit-modal";
import { PayPalDepositModal } from "@/components/modals/paypal-deposit-modal";
import { KYCStatusCard } from "@/components/dashboard/kyc-status-card";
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
  Eye,
  BarChart3,
  Activity,
  Globe,
  Zap,
  Star,
  ArrowUpRight,
  ArrowDownRight,
  Smartphone,
} from "lucide-react";
import { formatCurrency, formatAccountNumber, formatDateTime } from "@/lib/auth";
import type { Account, Transaction } from "@shared/schema";

export default function Dashboard() {
  const { user } = useAuth();
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isBillPayModalOpen, setIsBillPayModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isZelleModalOpen, setIsZelleModalOpen] = useState(false);
  const [isPayPalModalOpen, setIsPayPalModalOpen] = useState(false);

  const { data: accounts = [] } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const totalBalance = accounts.reduce((sum: number, account: Account) => sum + parseFloat(account.balance), 0);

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
    {
      icon: Smartphone,
      title: "Zelle Deposit",
      description: "Fast transfer",
      onClick: () => setIsZelleModalOpen(true),
    },
    {
      icon: CreditCard,
      title: "PayPal Deposit",
      description: "Quick funding",
      onClick: () => setIsPayPalModalOpen(true),
    },
  ];

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation />
      
      {/* Mobile Bottom Navigation */}
      <MobileBottomNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20 md:pb-8">
        {/* Enhanced Welcome Section - Responsive */}
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 rounded-2xl lg:rounded-3xl shadow-2xl p-4 md:p-6 lg:p-8 text-white mb-6 md:mb-8">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-purple-400/20"></div>
            <div className="absolute top-0 left-0 w-48 h-48 md:w-96 md:h-96 bg-blue-400/10 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
            <div className="absolute bottom-0 right-0 w-40 h-40 md:w-80 md:h-80 bg-purple-400/10 rounded-full translate-x-1/2 translate-y-1/2"></div>
          </div>
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-start justify-between mb-6 md:mb-8">
              <div className="flex items-center space-x-4 md:space-x-6 mb-4 md:mb-0">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-2xl md:rounded-3xl flex items-center justify-center shadow-lg">
                  <Star className="h-8 w-8 md:h-10 md:w-10 text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent mb-2">
                    Welcome back, {user.firstName}!
                  </h1>
                  <p className="text-blue-200 text-lg flex items-center">
                    <Activity className="h-5 w-5 mr-2" />
                    Your financial dashboard overview
                  </p>
                </div>
              </div>
              <div className="text-right bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                <p className="text-blue-200 text-sm flex items-center justify-end mb-2">
                  <Eye className="h-4 w-4 mr-2" />
                  Total Portfolio Value
                </p>
                <p className="text-5xl font-bold mb-3">{formatCurrency(totalBalance)}</p>
                <div className="flex items-center justify-end text-green-400">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  <span className="text-lg font-semibold">+2.5% this month</span>
                </div>
              </div>
            </div>
            
            {/* Advanced Quick Stats */}
            <div className="grid grid-cols-3 gap-6">
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                    <Wallet className="h-6 w-6 text-blue-300" />
                  </div>
                  <div className="text-right">
                    <p className="text-blue-200 text-sm font-medium">Active Accounts</p>
                    <p className="text-3xl font-bold">{accounts.filter(a => a.isActive).length}</p>
                  </div>
                </div>
                <div className="h-1 bg-blue-500/20 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-400 rounded-full w-3/4"></div>
                </div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-green-500/20 rounded-xl flex items-center justify-center">
                    <BarChart3 className="h-6 w-6 text-green-300" />
                  </div>
                  <div className="text-right">
                    <p className="text-blue-200 text-sm font-medium">This Month</p>
                    <p className="text-3xl font-bold">{transactions.length}</p>
                  </div>
                </div>
                <div className="h-1 bg-green-500/20 rounded-full overflow-hidden">
                  <div className="h-full bg-green-400 rounded-full w-4/5"></div>
                </div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                    <Shield className="h-6 w-6 text-emerald-300" />
                  </div>
                  <div className="text-right">
                    <p className="text-blue-200 text-sm font-medium">Security Status</p>
                    <p className="text-2xl font-bold text-emerald-400">Protected</p>
                  </div>
                </div>
                <div className="h-1 bg-emerald-500/20 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-400 rounded-full w-full"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {quickActions.map((action, index) => {
            const content = (
              <Card className="group cursor-pointer hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 bg-gradient-to-br from-white via-gray-50 to-blue-50 border-0 shadow-lg hover:shadow-blue-500/10">
                <CardContent className="p-8 text-center relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <ArrowUpRight className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="relative z-10">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 via-purple-600 to-pink-600 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg">
                      <action.icon className="text-white h-8 w-8" />
                    </div>
                    <p className="font-bold text-gray-900 mb-2 text-lg">{action.title}</p>
                    <p className="text-sm text-gray-600 mb-4">{action.description}</p>
                    <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-blue-500 to-purple-600 rounded-full transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500"></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );

            return action.href ? (
              <Link key={index} href={action.href}>
                {content}
              </Link>
            ) : (
              <button key={index} onClick={action.onClick} className="text-left">
                {content}
              </button>
            );
          })}
        </div>

        {/* KYC Status Card - Prominent Placement */}
        {user?.kycStatus !== "verified" && (
          <div className="mb-8">
            <KYCStatusCard 
              kycStatus={user?.kycStatus || undefined}
              firstName={user?.firstName || undefined}
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Enhanced Account Summary */}
            <Card className="shadow-lg border-0 bg-gradient-to-br from-white to-gray-50">
              <CardContent className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                      <BarChart3 className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Account Portfolio</h2>
                  </div>
                  <Button variant="outline" className="border-blue-200 text-blue-600 hover:bg-blue-50">
                    View All
                  </Button>
                </div>
                
                <div className="space-y-6">
                  {accounts.slice(0, 3).map((account) => {
                    const IconComponent = account.accountType === 'savings' ? PiggyBank : Wallet;
                    const colorClass = account.accountType === 'savings' ? 'from-green-500 to-emerald-600' : 'from-blue-500 to-indigo-600';
                    
                    return (
                      <div key={account.id} className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-6 hover:shadow-md transition-all duration-300">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className={`w-14 h-14 bg-gradient-to-br ${colorClass} rounded-2xl flex items-center justify-center shadow-lg`}>
                              <IconComponent className="text-white h-6 w-6" />
                            </div>
                            <div>
                              <p className="font-bold text-gray-900 text-lg">{account.accountName}</p>
                              <p className="text-sm text-gray-500">{formatAccountNumber(account.accountNumber)}</p>
                              <p className={`text-xs font-medium mt-1 ${account.isActive ? 'text-green-600' : 'text-red-600'}`}>
                                {account.isActive ? '● Active' : '● Inactive'}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-gray-900">{formatCurrency(account.balance)}</p>
                            <div className="flex items-center justify-end mt-1">
                              <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
                              <span className="text-sm text-green-600 font-medium">+1.2%</span>
                            </div>
                          </div>
                        </div>
                        <div className="mt-4 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div className={`h-full bg-gradient-to-r ${colorClass} rounded-full`} style={{width: '75%'}}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Enhanced Recent Transactions */}
            <Card className="shadow-lg border-0 bg-gradient-to-br from-white to-gray-50">
              <CardContent className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                      <Activity className="h-5 w-5 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Recent Activity</h2>
                  </div>
                  <Button variant="outline" className="border-purple-200 text-purple-600 hover:bg-purple-50">
                    View All
                  </Button>
                </div>
                
                <div className="space-y-4">
                  {transactions.slice(0, 5).map((transaction, index) => (
                    <div key={transaction.id} className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-purple-50 rounded-xl hover:shadow-md transition-all duration-300">
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          transaction.type === 'deposit' 
                            ? 'bg-gradient-to-br from-green-500 to-emerald-600' 
                            : 'bg-gradient-to-br from-red-500 to-pink-600'
                        }`}>
                          {transaction.type === 'deposit' ? (
                            <ArrowDownRight className="h-5 w-5 text-white" />
                          ) : (
                            <ArrowUpRight className="h-5 w-5 text-white" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 capitalize">{transaction.type}</p>
                          <p className="text-sm text-gray-500">{formatDateTime(transaction.createdAt || new Date())}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold text-lg ${
                          transaction.type === 'deposit' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.type === 'deposit' ? '+' : '-'}{formatCurrency(transaction.amount)}
                        </p>
                        <p className="text-xs text-gray-500">Processing</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Enhanced Sidebar */}
          <div className="space-y-8">
            {/* Quick Transfer */}
            <Card className="shadow-lg border-0 bg-gradient-to-br from-blue-500 to-purple-600 text-white">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-lg">Quick Transfer</h3>
                  <Zap className="h-5 w-5" />
                </div>
                <p className="text-blue-100 mb-4 text-sm">Send money instantly to your contacts</p>
                <Button onClick={() => setIsTransferModalOpen(true)} className="w-full bg-white text-blue-600 hover:bg-blue-50 font-semibold">
                  Start Transfer
                </Button>
              </CardContent>
            </Card>

            {/* Market Overview */}
            <Card className="shadow-lg border-0 bg-gradient-to-br from-white to-gray-50">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
                      <Globe className="h-4 w-4 text-white" />
                    </div>
                    <h3 className="font-bold text-gray-900">Market Overview</h3>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl">
                    <div>
                      <p className="font-medium text-gray-900">USD/EUR</p>
                      <p className="text-sm text-gray-500">Foreign Exchange</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">0.9234</p>
                      <div className="flex items-center text-green-600">
                        <TrendingUp className="h-3 w-3 mr-1" />
                        <span className="text-xs font-medium">+0.15%</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
                    <div>
                      <p className="font-medium text-gray-900">BTC/USD</p>
                      <p className="text-sm text-gray-500">Cryptocurrency</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">$104,807</p>
                      <div className="flex items-center text-green-600">
                        <TrendingUp className="h-3 w-3 mr-1" />
                        <span className="text-xs font-medium">+2.1%</span>
                      </div>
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
      <ZelleDepositModal
        isOpen={isZelleModalOpen}
        onClose={() => setIsZelleModalOpen(false)}
      />
      <PayPalDepositModal
        isOpen={isPayPalModalOpen}
        onClose={() => setIsPayPalModalOpen(false)}
      />
    </div>
  );
}