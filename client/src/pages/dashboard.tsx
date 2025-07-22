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
  MoreHorizontal,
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
        {/* Premium Executive Dashboard Header */}
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 rounded-3xl shadow-2xl mb-8">
          {/* Sophisticated Background Pattern */}
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400/10 to-purple-400/10"></div>
            <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-80 h-80 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"></div>
          </div>
          
          <div className="relative z-10 p-8 lg:p-12">
            {/* Executive Header */}
            <div className="flex flex-col lg:flex-row lg:items-start justify-between mb-8">
              <div className="flex items-start space-x-6 mb-6 lg:mb-0">
                <div className="relative">
                  <div className="w-24 h-24 bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 rounded-2xl flex items-center justify-center shadow-2xl">
                    <Star className="h-12 w-12 text-white" />
                  </div>
                  <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-400 rounded-full border-4 border-white shadow-lg animate-pulse"></div>
                </div>
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <h1 className="text-5xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent">
                      Welcome back, {user.firstName}
                    </h1>
                    <div className="px-3 py-1 bg-emerald-500/20 border border-emerald-400/30 rounded-full">
                      <span className="text-emerald-300 text-sm font-medium">Premium</span>
                    </div>
                  </div>
                  <p className="text-blue-200 text-xl flex items-center mb-2">
                    <Activity className="h-6 w-6 mr-3" />
                    Executive Financial Command Center
                  </p>
                  <p className="text-blue-300/80 text-sm">Last login: {user.lastLogin ? formatDateTime(user.lastLogin) : "First time"}</p>
                </div>
              </div>
              
              {/* Premium Portfolio Overview */}
              <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl min-w-[320px]">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-yellow-400/20 rounded-lg flex items-center justify-center">
                      <Eye className="h-5 w-5 text-yellow-300" />
                    </div>
                    <span className="text-blue-200 text-sm font-medium">Total Portfolio Value</span>
                  </div>
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                </div>
                <p className="text-6xl font-bold mb-4 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                  {formatCurrency(totalBalance)}
                </p>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="text-center">
                    <div className="flex items-center justify-center text-green-400 mb-1">
                      <TrendingUp className="h-4 w-4 mr-1" />
                      <span className="text-lg font-bold">+2.5%</span>
                    </div>
                    <p className="text-xs text-blue-300">This Month</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center text-emerald-400 mb-1">
                      <TrendingUp className="h-4 w-4 mr-1" />
                      <span className="text-lg font-bold">+12.8%</span>
                    </div>
                    <p className="text-xs text-blue-300">This Year</p>
                  </div>
                </div>
                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-green-400 via-emerald-500 to-cyan-400 rounded-full" style={{width: '78%'}}></div>
                </div>
              </div>
            </div>
            
            {/* Executive Insights Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-500 group">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300">
                    <Wallet className="h-7 w-7 text-white" />
                  </div>
                  <div className="text-right">
                    <p className="text-blue-200 text-sm font-medium mb-1">Active Accounts</p>
                    <p className="text-4xl font-bold">{accounts.filter(a => a.isActive).length}</p>
                    <p className="text-xs text-blue-300">+1 this month</p>
                  </div>
                </div>
                <div className="h-2 bg-blue-500/20 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full transition-all duration-1000" style={{width: '85%'}}></div>
                </div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-500 group">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300">
                    <BarChart3 className="h-7 w-7 text-white" />
                  </div>
                  <div className="text-right">
                    <p className="text-blue-200 text-sm font-medium mb-1">Transactions</p>
                    <p className="text-4xl font-bold">{transactions.length}</p>
                    <p className="text-xs text-green-300">This month</p>
                  </div>
                </div>
                <div className="h-2 bg-green-500/20 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-green-400 to-emerald-400 rounded-full transition-all duration-1000" style={{width: '92%'}}></div>
                </div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-500 group">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300">
                    <Shield className="h-7 w-7 text-white" />
                  </div>
                  <div className="text-right">
                    <p className="text-blue-200 text-sm font-medium mb-1">Security Score</p>
                    <p className="text-3xl font-bold text-emerald-400">98%</p>
                    <p className="text-xs text-emerald-300">Excellent</p>
                  </div>
                </div>
                <div className="h-2 bg-emerald-500/20 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full transition-all duration-1000" style={{width: '98%'}}></div>
                </div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-500 group">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300">
                    <TrendingUp className="h-7 w-7 text-white" />
                  </div>
                  <div className="text-right">
                    <p className="text-blue-200 text-sm font-medium mb-1">Growth Rate</p>
                    <p className="text-3xl font-bold text-pink-400">+12.8%</p>
                    <p className="text-xs text-pink-300">This year</p>
                  </div>
                </div>
                <div className="h-2 bg-purple-500/20 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-purple-400 to-pink-400 rounded-full transition-all duration-1000" style={{width: '78%'}}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Premium Quick Actions Hub */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                <Zap className="h-5 w-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Quick Actions</h2>
            </div>
            <div className="text-sm text-gray-500">Instant access to key functions</div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {quickActions.map((action, index) => {
              const gradients = [
                'from-blue-500 via-blue-600 to-indigo-600',
                'from-emerald-500 via-teal-600 to-cyan-600', 
                'from-purple-500 via-pink-600 to-rose-600',
                'from-orange-500 via-red-600 to-pink-600',
                'from-indigo-500 via-purple-600 to-pink-600',
                'from-teal-500 via-cyan-600 to-blue-600',
                'from-rose-500 via-pink-600 to-purple-600',
                'from-amber-500 via-orange-600 to-red-600'
              ];
              
              const content = (
                <Card className="group cursor-pointer hover:shadow-2xl transition-all duration-700 transform hover:-translate-y-3 bg-gradient-to-br from-white via-gray-50 to-blue-50/50 border-0 shadow-xl hover:shadow-blue-500/20 overflow-hidden">
                  <CardContent className="p-8 text-center relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-500 transform group-hover:scale-110">
                      <ArrowUpRight className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="absolute -top-20 -right-20 w-40 h-40 bg-gradient-to-br from-blue-400/10 to-purple-400/10 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-700 transform group-hover:scale-150"></div>
                    
                    <div className="relative z-10">
                      <div className={`w-20 h-20 bg-gradient-to-br ${gradients[index % gradients.length]} rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-2xl`}>
                        <action.icon className="text-white h-9 w-9" />
                      </div>
                      <p className="font-bold text-gray-900 mb-3 text-lg group-hover:text-blue-900 transition-colors duration-300">{action.title}</p>
                      <p className="text-sm text-gray-600 mb-4 group-hover:text-gray-700 transition-colors duration-300">{action.description}</p>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div className={`h-full bg-gradient-to-r ${gradients[index % gradients.length]} rounded-full transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-700`}></div>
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
                <button key={index} onClick={action.onClick} className="text-left w-full">
                  {content}
                </button>
              );
            })}
          </div>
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
            {/* Premium Account Portfolio */}
            <Card className="shadow-2xl border-0 bg-gradient-to-br from-white via-blue-50/30 to-indigo-50/50 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-xl">
                      <BarChart3 className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-gray-900">Portfolio Overview</h2>
                      <p className="text-gray-600">Comprehensive account management</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="px-4 py-2 bg-green-100 border border-green-200 rounded-full">
                      <span className="text-green-700 text-sm font-medium">All Systems Operational</span>
                    </div>
                    <Button variant="outline" className="border-blue-200 text-blue-600 hover:bg-blue-50 shadow-lg">
                      View Details
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-6">
                  {accounts.slice(0, 3).map((account, index) => {
                    const IconComponent = account.accountType === 'savings' ? PiggyBank : account.accountType === 'credit' ? CreditCard : Wallet;
                    const gradients = [
                      'from-blue-600 via-indigo-600 to-purple-600',
                      'from-emerald-600 via-teal-600 to-cyan-600',
                      'from-orange-600 via-red-600 to-pink-600',
                      'from-purple-600 via-indigo-600 to-blue-600',
                      'from-teal-600 via-cyan-600 to-blue-600'
                    ];
                    const colorClass = gradients[index % gradients.length];
                    const balance = parseFloat(account.balance);
                    const isNegative = balance < 0;
                    
                    return (
                      <div key={account.id} className="group p-6 bg-gradient-to-br from-white via-gray-50/50 to-blue-50/30 rounded-3xl border border-gray-200/50 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-500 hover:-translate-y-1">
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center space-x-5">
                            <div className={`w-16 h-16 bg-gradient-to-br ${colorClass} rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                              <IconComponent className="text-white h-8 w-8" />
                            </div>
                            <div>
                              <p className="font-bold text-gray-900 text-xl mb-1">{account.accountName}</p>
                              <p className="text-sm text-gray-500 font-mono">{formatAccountNumber(account.accountNumber)}</p>
                              <div className="flex items-center mt-2 space-x-3">
                                <div className={`flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                                  account.isActive 
                                    ? 'bg-green-100 text-green-700 border border-green-200' 
                                    : 'bg-red-100 text-red-700 border border-red-200'
                                }`}>
                                  <div className={`w-2 h-2 rounded-full mr-2 ${account.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                                  {account.isActive ? 'Active' : 'Inactive'}
                                </div>
                                <div className="text-xs text-gray-500 capitalize bg-gray-100 px-2 py-1 rounded-full">
                                  {account.accountType}
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className={`text-3xl font-bold mb-2 ${isNegative ? 'text-red-600' : 'text-gray-900'}`}>
                              {formatCurrency(account.balance)}
                            </p>
                            <div className="flex items-center justify-end space-x-2">
                              <div className="flex items-center text-green-600">
                                <TrendingUp className="h-4 w-4 mr-1" />
                                <span className="text-sm font-semibold">+1.2%</span>
                              </div>
                              <div className="text-xs text-gray-500">30d</div>
                            </div>
                            <div className="mt-2 text-xs text-gray-500">
                              Available: {formatCurrency(Math.abs(balance * 0.95))}
                            </div>
                          </div>
                        </div>
                        
                        {/* Account Performance Bar */}
                        <div className="mb-4">
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-xs text-gray-600 font-medium">Account Activity</span>
                            <span className="text-xs text-gray-500">85% utilization</span>
                          </div>
                          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                            <div className={`h-full bg-gradient-to-r ${colorClass} rounded-full transition-all duration-1000 group-hover:scale-x-105`} style={{width: '85%'}}></div>
                          </div>
                        </div>
                        
                        {/* Quick Action Buttons */}
                        <div className="flex items-center space-x-3">
                          <button onClick={() => setIsTransferModalOpen(true)} className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2 px-4 rounded-xl font-medium text-sm hover:shadow-lg transition-all duration-300 hover:scale-105">
                            Transfer
                          </button>
                          <Link href="/accounts" className="flex-1">
                            <button className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-xl font-medium text-sm hover:bg-gray-200 transition-all duration-300">
                              Details
                            </button>
                          </Link>
                          <button className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center hover:bg-gray-200 transition-all duration-300">
                            <MoreHorizontal className="h-4 w-4 text-gray-600" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Premium Recent Transactions */}
            <Card className="shadow-2xl border-0 bg-gradient-to-br from-white via-purple-50/20 to-pink-50/30 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-600 via-pink-600 to-rose-600 rounded-2xl flex items-center justify-center shadow-xl">
                      <Activity className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-gray-900">Activity Feed</h2>
                      <p className="text-gray-600">Real-time transaction monitoring</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="px-3 py-1 bg-green-100 border border-green-200 rounded-full">
                      <span className="text-green-700 text-xs font-medium">Live</span>
                    </div>
                    <Button variant="outline" className="border-purple-200 text-purple-600 hover:bg-purple-50 shadow-lg">
                      View All
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-4">
                  {transactions.slice(0, 5).map((transaction, index) => {
                    const transactionGradients = [
                      'from-green-500 to-emerald-600',
                      'from-blue-500 to-indigo-600', 
                      'from-purple-500 to-pink-600',
                      'from-orange-500 to-red-600',
                      'from-teal-500 to-cyan-600'
                    ];
                    
                    return (
                      <div key={transaction.id} className="group p-5 bg-gradient-to-r from-white via-gray-50/50 to-purple-50/50 rounded-2xl border border-gray-200/50 hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-500 hover:-translate-y-1">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 ${
                              transaction.type === 'deposit' 
                                ? 'bg-gradient-to-br from-green-500 to-emerald-600' 
                                : `bg-gradient-to-br ${transactionGradients[index % transactionGradients.length]}`
                            }`}>
                              {transaction.type === 'deposit' ? (
                                <ArrowDownRight className="h-6 w-6 text-white" />
                              ) : (
                                <ArrowUpRight className="h-6 w-6 text-white" />
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-gray-900 capitalize text-lg mb-1">{transaction.type}</p>
                              <p className="text-sm text-gray-500 mb-1">{formatDateTime(transaction.createdAt || new Date())}</p>
                              <div className="flex items-center space-x-2">
                                <div className="px-2 py-1 bg-blue-100 border border-blue-200 rounded-full">
                                  <span className="text-blue-700 text-xs font-medium">Bank Transfer</span>
                                </div>
                                <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                                <span className="text-xs text-gray-500">ID: {transaction.id.toString().padStart(6, '0')}</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className={`font-bold text-2xl mb-1 ${
                              transaction.type === 'deposit' ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {transaction.type === 'deposit' ? '+' : '-'}{formatCurrency(transaction.amount)}
                            </p>
                            <div className="flex items-center justify-end space-x-2 mb-1">
                              <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
                              <span className="text-xs text-orange-600 font-medium">Processing</span>
                            </div>
                            <p className="text-xs text-gray-500">Est. 2-3 hours</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Premium Executive Sidebar */}
          <div className="space-y-8">
            {/* Executive Quick Transfer */}
            <Card className="shadow-2xl border-0 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 text-white overflow-hidden">
              <CardContent className="p-8 relative">
                <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent"></div>
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bold text-2xl">Instant Transfer</h3>
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                      <Zap className="h-6 w-6" />
                    </div>
                  </div>
                  <p className="text-blue-100 mb-6 text-base leading-relaxed">Send money instantly to any account with our premium transfer service</p>
                  <Button onClick={() => setIsTransferModalOpen(true)} className="w-full bg-white text-blue-600 hover:bg-blue-50 font-bold py-3 text-lg shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105">
                    Start Transfer
                  </Button>
                  <div className="mt-4 text-center">
                    <span className="text-xs text-blue-200">Available 24/7 • Instant Processing</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Premium Market Intelligence */}
            <Card className="shadow-2xl border-0 bg-gradient-to-br from-white via-emerald-50/30 to-teal-50/50 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-2xl flex items-center justify-center shadow-xl">
                      <Globe className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-xl">Market Intelligence</h3>
                      <p className="text-gray-600 text-sm">Live market data</p>
                    </div>
                  </div>
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                </div>
                
                <div className="space-y-4">
                  <div className="group p-4 bg-gradient-to-r from-emerald-50/50 via-green-50/50 to-teal-50/50 rounded-2xl border border-emerald-200/50 hover:shadow-lg transition-all duration-300">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-bold text-gray-900 text-lg">USD/EUR</p>
                        <p className="text-sm text-gray-600">Foreign Exchange</p>
                        <div className="mt-2 h-1 bg-emerald-200 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{width: '65%'}}></div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900 text-xl">0.9234</p>
                        <div className="flex items-center text-green-600 mt-1">
                          <TrendingUp className="h-4 w-4 mr-1" />
                          <span className="text-sm font-bold">+0.15%</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">24h change</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="group p-4 bg-gradient-to-r from-blue-50/50 via-indigo-50/50 to-purple-50/50 rounded-2xl border border-blue-200/50 hover:shadow-lg transition-all duration-300">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-bold text-gray-900 text-lg">BTC/USD</p>
                        <p className="text-sm text-gray-600">Cryptocurrency</p>
                        <div className="mt-2 h-1 bg-blue-200 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-500 rounded-full" style={{width: '82%'}}></div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900 text-xl">$104,807</p>
                        <div className="flex items-center text-green-600 mt-1">
                          <TrendingUp className="h-4 w-4 mr-1" />
                          <span className="text-sm font-bold">+2.1%</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">24h change</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="group p-4 bg-gradient-to-r from-purple-50/50 via-pink-50/50 to-rose-50/50 rounded-2xl border border-purple-200/50 hover:shadow-lg transition-all duration-300">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-bold text-gray-900 text-lg">S&P 500</p>
                        <p className="text-sm text-gray-600">Stock Index</p>
                        <div className="mt-2 h-1 bg-purple-200 rounded-full overflow-hidden">
                          <div className="h-full bg-purple-500 rounded-full" style={{width: '74%'}}></div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900 text-xl">5,847</p>
                        <div className="flex items-center text-green-600 mt-1">
                          <TrendingUp className="h-4 w-4 mr-1" />
                          <span className="text-sm font-bold">+0.8%</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">24h change</p>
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