import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/hooks/use-auth";
import { Navigation } from "@/components/layout/navigation";

import { MobileBottomNav } from "@/components/mobile/mobile-bottom-nav";
import { TransferModal } from "@/components/modals/transfer-modal";
import { BillPaymentModal } from "@/components/modals/bill-payment-modal";
import { ProfileModal } from "@/components/modals/profile-modal";
import { ZelleDepositModal } from "@/components/modals/zelle-deposit-modal";
import { PayPalDepositModal } from "@/components/modals/paypal-deposit-modal";
import { KYCStatusCard } from "@/components/dashboard/kyc-status-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useToast } from "@/hooks/use-toast";
import { ArrowLeftRight, FileText, CreditCard, Settings, PiggyBank, Wallet, TrendingUp, Shield, Eye, BarChart3, Activity, Globe, Zap, Star, ArrowUpRight, ArrowDownRight, Smartphone, MoreHorizontal, Send, Plus, CheckCircle, Lock, Unlock, Fingerprint, Key, XCircle, PieChart, Bitcoin, Download, Grid } from "lucide-react";
import { formatCurrency, formatAccountNumber, formatDateTime } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import type { Account, Transaction, Payee, WireTransfer } from "@shared/schema";

export default function Dashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Modal states
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isBillPayModalOpen, setIsBillPayModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isZelleModalOpen, setIsZelleModalOpen] = useState(false);
  const [isPayPalModalOpen, setIsPayPalModalOpen] = useState(false);
  const [show2faDialog, setShow2faDialog] = useState(false);
  const [twofaSetup, setTwofaSetup] = useState<{ qrCode: string; secret: string } | null>(null);
  const [twofaCode, setTwofaCode] = useState("");
  const [biometricBusy, setBiometricBusy] = useState(false);
  
  // Dashboard section states
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedAccount, setSelectedAccount] = useState<string>("");
  const [isCardLocked, setIsCardLocked] = useState(false);
  const [transferAmount, setTransferAmount] = useState("");
  const [transferTo, setTransferTo] = useState("");
  const [billAmount, setBillAmount] = useState("");
  const [selectedPayee, setSelectedPayee] = useState("");
  const [newPayeeName, setNewPayeeName] = useState("");
  const [newPayeeAccount, setNewPayeeAccount] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Data queries
  const { data: accounts = [] } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
    retry: false,
    throwOnError: false,
  });

  const { data: payees = [] } = useQuery<Payee[]>({
    queryKey: ["/api/payees"],
    retry: false,
    throwOnError: false,
  });

  const { data: webauthnStatus } = useQuery<any>({
    queryKey: ["/api/auth/webauthn/status"],
    enabled: !!user,
    retry: false,
  });

  // Real security signals for the Security tab (not placeholders)
  const currentUser: any = (user as any)?.user ?? user;
  const twoFactorOn = !!currentUser?.twoFactorEnabled;
  const hasPasskey = !!(webauthnStatus as any)?.registered;
  const passwordDays = currentUser?.updatedAt
    ? Math.floor((Date.now() - new Date(currentUser.updatedAt).getTime()) / 86400000)
    : null;
  const passwordLabel =
    passwordDays === null ? "Last changed —"
    : passwordDays <= 0 ? "Changed today"
    : passwordDays === 1 ? "Changed yesterday"
    : `Last changed ${passwordDays} days ago`;
  const securityScore = 30 + (twoFactorOn ? 35 : 0) + (hasPasskey ? 20 : 0) + (passwordDays !== null && passwordDays <= 90 ? 15 : 0);

  const handle2faSetup = async () => {
    try {
      const res = await apiRequest("POST", "/api/security/2fa/setup", {});
      const data = await res.json();
      setTwofaSetup({ qrCode: data.qrCode, secret: data.secret });
      setTwofaCode("");
    } catch (error: any) {
      toast({ title: "Setup Failed", description: error.message || "Could not start 2FA setup", variant: "destructive" });
    }
  };

  const handle2faVerify = async () => {
    try {
      await apiRequest("POST", "/api/security/2fa/verify", { code: twofaCode.trim() });
      toast({ title: "2FA Enabled", description: "Your account is now secured with two-factor authentication." });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      setShow2faDialog(false);
      setTwofaSetup(null);
      setTwofaCode("");
    } catch {
      toast({ title: "Invalid Code", description: "That code didn't match. Check your authenticator app and try again.", variant: "destructive" });
    }
  };

  const handle2faDisable = async () => {
    try {
      await apiRequest("POST", "/api/security/2fa/disable", { code: twofaCode.trim() });
      toast({ title: "2FA Disabled", description: "Two-factor authentication has been turned off." });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      setShow2faDialog(false);
      setTwofaCode("");
    } catch {
      toast({ title: "Invalid Code", description: "Enter your current authenticator code to disable 2FA.", variant: "destructive" });
    }
  };

  const handleBiometric = async () => {
    setBiometricBusy(true);
    try {
      if (hasPasskey) {
        await apiRequest("DELETE", "/api/auth/webauthn/passkeys", {});
        toast({ title: "Biometric Login Removed", description: "Passkeys for this account have been removed." });
      } else {
        const { startRegistration } = await import("@simplewebauthn/browser");
        const optRes = await fetch("/api/auth/webauthn/register-options", { credentials: "include" });
        if (!optRes.ok) throw new Error("Could not start biometric setup");
        const optionsJSON = await optRes.json();
        const response = await startRegistration({ optionsJSON });
        await apiRequest("POST", "/api/auth/webauthn/register-verify", { response });
        toast({ title: "Biometric Login Enabled", description: "You can now sign in with your fingerprint or face on this device." });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/auth/webauthn/status"] });
    } catch {
      toast({
        title: "Biometric Setup Didn't Complete",
        description: "This device/browser may not support passkeys, or no authenticator is configured. You can still use password + 2FA sign-in.",
        variant: "destructive",
      });
    } finally {
      setBiometricBusy(false);
    }
  };

  const { data: wireTransfers = [] } = useQuery<WireTransfer[]>({
    queryKey: ["/api/wire-transfers"],
    retry: false,
    throwOnError: false,
  });

  const totalBalance = accounts.reduce((sum: number, account: Account) => sum + parseFloat(account.balance), 0);
  
  // Quick mutations
  const transferMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("/api/transfers", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({ title: "Transfer initiated successfully!" });
      setTransferAmount("");
      setTransferTo("");
    },
  });

  const billPayMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("/api/bill-payments", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({ title: "Bill payment scheduled successfully!" });
      setBillAmount("");
      setSelectedPayee("");
    },
  });

  const addPayeeMutation = useMutation({
    mutationFn: async (data: any) => apiRequest("/api/payees", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/payees"] });
      toast({ title: "Payee added successfully!" });
      setNewPayeeName("");
      setNewPayeeAccount("");
    },
  });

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

  // Handle quick transfers
  const handleQuickTransfer = () => {
    if (!transferAmount || !transferTo || !selectedAccount) {
      toast({ title: "Please fill in all transfer fields", variant: "destructive" });
      return;
    }
    transferMutation.mutate({
      fromAccountId: selectedAccount,
      toAccountNumber: transferTo,
      amount: parseFloat(transferAmount),
      type: "internal"
    });
  };

  // Handle quick bill payment
  const handleQuickBillPay = () => {
    if (!billAmount || !selectedPayee || !selectedAccount) {
      toast({ title: "Please fill in all payment fields", variant: "destructive" });
      return;
    }
    billPayMutation.mutate({
      accountId: selectedAccount,
      payeeId: selectedPayee,
      amount: parseFloat(billAmount)
    });
  };

  // Handle add new payee
  const handleAddPayee = () => {
    if (!newPayeeName || !newPayeeAccount) {
      toast({ title: "Please fill in payee details", variant: "destructive" });
      return;
    }
    addPayeeMutation.mutate({
      payeeName: newPayeeName,
      accountNumber: newPayeeAccount,
      routingNumber: "123456789"
    });
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Navigation />
      <MobileBottomNav />

      {/* Unified Responsive Dashboard Container */}
      <div className="container mx-auto px-2 sm:px-4 lg:px-6 xl:px-8 py-4 sm:py-6 lg:py-8 pb-20 md:pb-8 max-w-[1400px]">
        {/* Executive Header - Fully Responsive */}
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 rounded-2xl lg:rounded-3xl shadow-2xl mb-4 sm:mb-6 lg:mb-8">
          <div className="absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400/10 to-purple-400/10"></div>
            <div className="absolute top-0 left-0 w-32 h-32 sm:w-64 sm:h-64 lg:w-96 lg:h-96 bg-gradient-to-br from-blue-400/20 to-cyan-400/20 rounded-full -translate-x-1/2 -translate-y-1/2 blur-xl sm:blur-2xl lg:blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-24 h-24 sm:w-48 sm:h-48 lg:w-80 lg:h-80 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full translate-x-1/2 translate-y-1/2 blur-xl sm:blur-2xl lg:blur-3xl"></div>
          </div>
          
          <div className="relative z-10 p-4 sm:p-6 lg:p-8 xl:p-12">
            <div className="flex flex-col xl:flex-row xl:items-start justify-between mb-4 sm:mb-6 lg:mb-8">
              <div className="flex flex-col sm:flex-row sm:items-start space-y-4 sm:space-y-0 sm:space-x-4 lg:space-x-6 mb-4 sm:mb-6 xl:mb-0">
                <div className="relative flex-shrink-0 self-start">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 bg-gradient-to-br from-yellow-400 via-orange-500 to-red-500 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-2xl">
                    <Star className="h-8 w-8 sm:h-10 sm:w-10 lg:h-12 lg:w-12 text-white" />
                  </div>
                  <div className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 w-4 h-4 sm:w-6 sm:h-6 bg-green-400 rounded-full border-2 sm:border-4 border-white shadow-lg animate-pulse"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:space-x-3 mb-2 sm:mb-3">
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent leading-tight">
                      Welcome back, {currentUser?.firstName ?? user.firstName}
                    </h1>
                    <div className="px-2 py-1 sm:px-3 sm:py-1 bg-emerald-500/20 border border-emerald-400/30 rounded-full self-start mt-1 sm:mt-0">
                      <span className="text-emerald-300 text-xs sm:text-sm font-medium">Premium</span>
                    </div>
                  </div>
                  <p className="text-blue-200 text-sm sm:text-base lg:text-lg xl:text-xl flex items-center mb-1 sm:mb-2">
                    <Activity className="h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 mr-2 sm:mr-3 flex-shrink-0" />
                    Executive Financial Command Center
                  </p>
                  <p className="text-blue-300/80 text-xs sm:text-sm">Last login: {currentUser?.lastLogin ? formatDateTime(currentUser.lastLogin) : "First time"}</p>
                </div>
              </div>
              
              {/* Portfolio Overview - Responsive */}
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl lg:rounded-3xl p-4 sm:p-6 lg:p-8 border border-white/20 shadow-2xl w-full xl:min-w-[320px] xl:max-w-[380px]">
                <div className="flex items-center justify-between mb-3 sm:mb-4 lg:mb-6">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className="w-6 h-6 sm:w-8 sm:h-8 bg-yellow-400/20 rounded-lg flex items-center justify-center">
                      <Eye className="h-3 w-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5 text-yellow-300" />
                    </div>
                    <span className="text-blue-200 text-xs sm:text-sm font-medium">Total Portfolio</span>
                  </div>
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-400 rounded-full animate-pulse"></div>
                </div>
                <p className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold mb-3 sm:mb-4 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent leading-tight">
                  {formatCurrency(totalBalance)}
                </p>
                <div className="grid grid-cols-2 gap-2 sm:gap-4 mb-3 sm:mb-4 lg:mb-6">
                  <div className="text-center">
                    <div className="flex items-center justify-center text-green-400 mb-1">
                      <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                      <span className="text-sm sm:text-base lg:text-lg font-bold">+2.5%</span>
                    </div>
                    <p className="text-xs text-blue-300">This Month</p>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center text-emerald-400 mb-1">
                      <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                      <span className="text-sm sm:text-base lg:text-lg font-bold">+12.8%</span>
                    </div>
                    <p className="text-xs text-blue-300">This Year</p>
                  </div>
                </div>
                <div className="h-1.5 sm:h-2 bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-green-400 via-emerald-500 to-cyan-400 rounded-full transition-all duration-1000" style={{width: '78%'}}></div>
                </div>
              </div>
            </div>
            
            {/* Executive Insights - Responsive Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6">
              <div className="bg-white/10 backdrop-blur-xl rounded-xl lg:rounded-2xl p-3 sm:p-4 lg:p-6 border border-white/20 hover:bg-white/15 transition-all duration-500 group">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 sm:mb-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl lg:rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300 mb-2 sm:mb-0">
                    <Wallet className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 text-white" />
                  </div>
                  <div className="text-left sm:text-right flex-1 sm:flex-none">
                    <p className="text-blue-200 text-xs sm:text-sm font-medium mb-1">Accounts</p>
                    <p className="text-2xl sm:text-3xl lg:text-4xl font-bold">{accounts.filter(a => a.isActive).length}</p>
                    <p className="text-xs text-blue-300">+1 month</p>
                  </div>
                </div>
                <div className="h-1.5 sm:h-2 bg-blue-500/20 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-400 to-cyan-400 rounded-full transition-all duration-1000" style={{width: '85%'}}></div>
                </div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-xl rounded-xl lg:rounded-2xl p-3 sm:p-4 lg:p-6 border border-white/20 hover:bg-white/15 transition-all duration-500 group">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 sm:mb-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl lg:rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300 mb-2 sm:mb-0">
                    <BarChart3 className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 text-white" />
                  </div>
                  <div className="text-left sm:text-right flex-1 sm:flex-none">
                    <p className="text-blue-200 text-xs sm:text-sm font-medium mb-1">Transactions</p>
                    <p className="text-2xl sm:text-3xl lg:text-4xl font-bold">{transactions.length}</p>
                    <p className="text-xs text-green-300">This month</p>
                  </div>
                </div>
                <div className="h-1.5 sm:h-2 bg-green-500/20 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-green-400 to-emerald-400 rounded-full transition-all duration-1000" style={{width: '92%'}}></div>
                </div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-xl rounded-xl lg:rounded-2xl p-3 sm:p-4 lg:p-6 border border-white/20 hover:bg-white/15 transition-all duration-500 group">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 sm:mb-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl lg:rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300 mb-2 sm:mb-0">
                    <Shield className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 text-white" />
                  </div>
                  <div className="text-left sm:text-right flex-1 sm:flex-none">
                    <p className="text-blue-200 text-xs sm:text-sm font-medium mb-1">Security</p>
                    <p className={`text-xl sm:text-2xl lg:text-3xl font-bold ${securityScore >= 80 ? "text-emerald-400" : securityScore >= 50 ? "text-amber-400" : "text-red-400"}`}>{securityScore}%</p>
                    <p className={`text-xs ${securityScore >= 80 ? "text-emerald-300" : securityScore >= 50 ? "text-amber-300" : "text-red-300"}`}>
                      {securityScore >= 80 ? "Excellent" : securityScore >= 50 ? "Good" : "Needs Attention"}
                    </p>
                  </div>
                </div>
                <div className="h-1.5 sm:h-2 bg-emerald-500/20 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-emerald-400 to-teal-400 rounded-full transition-all duration-1000" style={{width: `${securityScore}%`}}></div>
                </div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-xl rounded-xl lg:rounded-2xl p-3 sm:p-4 lg:p-6 border border-white/20 hover:bg-white/15 transition-all duration-500 group">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 sm:mb-4">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl lg:rounded-2xl flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300 mb-2 sm:mb-0">
                    <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 lg:h-7 lg:w-7 text-white" />
                  </div>
                  <div className="text-left sm:text-right flex-1 sm:flex-none">
                    <p className="text-blue-200 text-xs sm:text-sm font-medium mb-1">Growth</p>
                    <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-pink-400">+12.8%</p>
                    <p className="text-xs text-pink-300">This year</p>
                  </div>
                </div>
                <div className="h-1.5 sm:h-2 bg-purple-500/20 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-purple-400 to-pink-400 rounded-full transition-all duration-1000" style={{width: '78%'}}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Comprehensive Banking Functions - Unified Tabs Interface */}
        <div className="mb-4 sm:mb-6 lg:mb-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            {/* Responsive Tab Navigation */}
            <div className="mb-4 sm:mb-6">
              <ScrollArea className="w-full">
                <TabsList className="inline-flex h-12 sm:h-14 items-center justify-start rounded-xl bg-white/80 backdrop-blur-sm border border-gray-200/50 p-1 text-gray-500 shadow-lg w-full sm:w-auto min-w-full overflow-x-auto">
                  <TabsTrigger value="overview" className="inline-flex items-center justify-center whitespace-nowrap rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg min-w-[80px] sm:min-w-[100px]">
                    <Activity className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                    Overview
                  </TabsTrigger>
                  <TabsTrigger value="accounts" className="inline-flex items-center justify-center whitespace-nowrap rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg min-w-[80px] sm:min-w-[100px]">
                    <Wallet className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                    Accounts
                  </TabsTrigger>
                  <TabsTrigger value="transfers" className="inline-flex items-center justify-center whitespace-nowrap rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg min-w-[80px] sm:min-w-[100px]">
                    <ArrowLeftRight className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                    Transfers
                  </TabsTrigger>
                  <TabsTrigger value="bills" className="inline-flex items-center justify-center whitespace-nowrap rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg min-w-[80px] sm:min-w-[100px]">
                    <FileText className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                    Bills
                  </TabsTrigger>
                  <TabsTrigger value="cards" className="inline-flex items-center justify-center whitespace-nowrap rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg min-w-[80px] sm:min-w-[100px]">
                    <CreditCard className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                    Cards
                  </TabsTrigger>
                  <TabsTrigger value="security" className="inline-flex items-center justify-center whitespace-nowrap rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg min-w-[80px] sm:min-w-[100px]">
                    <Shield className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                    Security
                  </TabsTrigger>
                  <TabsTrigger value="crypto" className="inline-flex items-center justify-center whitespace-nowrap rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg min-w-[80px] sm:min-w-[100px]">
                    <Bitcoin className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                    Crypto
                  </TabsTrigger>
                  <TabsTrigger value="analytics" className="inline-flex items-center justify-center whitespace-nowrap rounded-lg px-3 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-600 data-[state=active]:to-purple-600 data-[state=active]:text-white data-[state=active]:shadow-lg min-w-[80px] sm:min-w-[100px]">
                    <PieChart className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
                    Analytics
                  </TabsTrigger>
                </TabsList>
              </ScrollArea>
            </div>

            {/* Tab Content Areas */}
            <TabsContent value="overview" className="space-y-4 sm:space-y-6">
              {/* KYC Status Card */}
              {user?.kycStatus !== "verified" && (
                <KYCStatusCard 
                  kycStatus={user?.kycStatus || undefined}
                  firstName={user?.firstName || undefined}
                />
              )}

              <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
                {/* Main Content - Responsive */}
                <div className="xl:col-span-2 space-y-4 sm:space-y-6">
                  {/* Account Portfolio */}
                  <Card className="shadow-xl border-0 bg-gradient-to-br from-white via-blue-50/30 to-indigo-50/50 backdrop-blur-sm">
                    <CardContent className="p-4 sm:p-6 lg:p-8">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 lg:mb-8 space-y-3 sm:space-y-0">
                        <div className="flex items-center space-x-3 sm:space-x-4">
                          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-xl">
                            <BarChart3 className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                          </div>
                          <div>
                            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Portfolio</h2>
                            <p className="text-gray-600 text-sm sm:text-base">Account overview</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 self-start sm:self-auto">
                          All Active
                        </Badge>
                      </div>
                      
                      <div className="space-y-4 sm:space-y-6">
                        {accounts.slice(0, 3).map((account, index) => {
                          const IconComponent = account.accountType === 'savings' ? PiggyBank : account.accountType === 'credit' ? CreditCard : Wallet;
                          const gradients = [
                            'from-blue-600 via-indigo-600 to-purple-600',
                            'from-emerald-600 via-teal-600 to-cyan-600',
                            'from-orange-600 via-red-600 to-pink-600'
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
                          <button 
                            onClick={() => window.location.href = '/accounts'}
                            className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-xl font-medium text-sm hover:bg-gray-200 transition-all duration-300"
                          >
                            Details
                          </button>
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
            </TabsContent>

            {/* Transfers Tab Content */}
            <TabsContent value="transfers" className="space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {/* Quick Transfer Form */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Send className="h-5 w-5 mr-2" />
                      Quick Transfer
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Select value={selectedAccount} onValueChange={setSelectedAccount}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select account" />
                      </SelectTrigger>
                      <SelectContent>
                        {accounts.map((account) => (
                          <SelectItem key={account.id} value={account.id.toString()}>
                            {account.accountName} - {formatCurrency(account.balance)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder="Recipient account number"
                      value={transferTo}
                      onChange={(e) => setTransferTo(e.target.value)}
                    />
                    <Input
                      placeholder="Amount"
                      type="number"
                      value={transferAmount}
                      onChange={(e) => setTransferAmount(e.target.value)}
                    />
                    <Button 
                      onClick={handleQuickTransfer}
                      disabled={transferMutation.isPending}
                      className="w-full"
                    >
                      {transferMutation.isPending ? "Processing..." : "Transfer Now"}
                    </Button>
                  </CardContent>
                </Card>

                {/* Recent Transfers */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Transfers</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {transactions.filter(t => t.type === 'transfer').slice(0, 5).map((transfer) => (
                        <div key={transfer.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <ArrowLeftRight className="h-4 w-4 text-blue-600" />
                            <div>
                              <p className="font-medium text-sm">Transfer</p>
                              <p className="text-xs text-gray-500">{formatDateTime(transfer.createdAt || new Date())}</p>
                            </div>
                          </div>
                          <span className="font-semibold text-red-600">-{formatCurrency(transfer.amount)}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Bills Tab Content */}
            <TabsContent value="bills" className="space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {/* Pay Bills Form */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <FileText className="h-5 w-5 mr-2" />
                      Pay Bills
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Select value={selectedAccount} onValueChange={setSelectedAccount}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select account" />
                      </SelectTrigger>
                      <SelectContent>
                        {accounts.map((account) => (
                          <SelectItem key={account.id} value={account.id.toString()}>
                            {account.accountName} - {formatCurrency(account.balance)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={selectedPayee} onValueChange={setSelectedPayee}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select payee" />
                      </SelectTrigger>
                      <SelectContent>
                        {payees.map((payee) => (
                          <SelectItem key={payee.id} value={payee.id.toString()}>
                            {payee.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder="Amount"
                      type="number"
                      value={billAmount}
                      onChange={(e) => setBillAmount(e.target.value)}
                    />
                    <Button 
                      onClick={handleQuickBillPay}
                      disabled={billPayMutation.isPending}
                      className="w-full"
                    >
                      {billPayMutation.isPending ? "Processing..." : "Pay Bill"}
                    </Button>
                  </CardContent>
                </Card>

                {/* Add New Payee */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Plus className="h-5 w-5 mr-2" />
                      Add Payee
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Input
                      placeholder="Payee name"
                      value={newPayeeName}
                      onChange={(e) => setNewPayeeName(e.target.value)}
                    />
                    <Input
                      placeholder="Account number"
                      value={newPayeeAccount}
                      onChange={(e) => setNewPayeeAccount(e.target.value)}
                    />
                    <Button 
                      onClick={handleAddPayee}
                      disabled={addPayeeMutation.isPending}
                      className="w-full"
                    >
                      {addPayeeMutation.isPending ? "Adding..." : "Add Payee"}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Accounts Tab Content */}
            <TabsContent value="accounts" className="space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {accounts.map((account, index) => {
                  const IconComponent = account.accountType === 'savings' ? PiggyBank : account.accountType === 'credit' ? CreditCard : Wallet;
                  const gradients = [
                    'from-blue-600 to-indigo-600',
                    'from-emerald-600 to-teal-600',
                    'from-orange-600 to-red-600',
                    'from-purple-600 to-pink-600',
                    'from-teal-600 to-cyan-600'
                  ];
                  const colorClass = gradients[index % gradients.length];

                  return (
                    <Card key={account.id} className="hover:shadow-lg transition-all duration-300">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className={`w-12 h-12 bg-gradient-to-br ${colorClass} rounded-xl flex items-center justify-center shadow-lg`}>
                            <IconComponent className="h-6 w-6 text-white" />
                          </div>
                          <Badge variant={account.isActive ? "default" : "secondary"}>
                            {account.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <h3 className="font-bold text-lg mb-1">{account.accountName}</h3>
                        <p className="text-sm text-gray-500 mb-3">{formatAccountNumber(account.accountNumber)}</p>
                        <p className="text-2xl font-bold mb-4">{formatCurrency(account.balance)}</p>
                        <div className="flex space-x-2">
                          <Button size="sm" variant="outline" className="flex-1">
                            View Details
                          </Button>
                          <Button size="sm" className="flex-1">
                            Transfer
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            {/* Cards Tab Content */}
            <TabsContent value="cards" className="space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                <Card className="bg-gradient-to-br from-gray-900 to-gray-700 text-white">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-8">
                      <div>
                        <p className="text-gray-300 text-sm">Debit Card</p>
                        <p className="text-xl font-bold">Capital Bankers</p>
                      </div>
                      <CreditCard className="h-8 w-8 text-gray-300" />
                    </div>
                    <div className="space-y-4 mb-6">
                      <p className="text-2xl font-mono tracking-wider">•••• •••• •••• 1234</p>
                      <div className="flex justify-between">
                        <div>
                          <p className="text-gray-300 text-xs">Valid Thru</p>
                          <p className="font-semibold">12/27</p>
                        </div>
                        <div>
                          <p className="text-gray-300 text-xs">CVV</p>
                          <p className="font-semibold">•••</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <Button 
                        variant="secondary" 
                        size="sm"
                        onClick={() => setIsCardLocked(!isCardLocked)}
                      >
                        {isCardLocked ? <Unlock className="h-4 w-4 mr-2" /> : <Lock className="h-4 w-4 mr-2" />}
                        {isCardLocked ? "Unlock" : "Lock"}
                      </Button>
                      <Badge variant={isCardLocked ? "destructive" : "default"}>
                        {isCardLocked ? "Locked" : "Active"}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Plus className="h-5 w-5 mr-2" />
                      Order New Card
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">Get a new debit card delivered to your address</p>
                    <Button className="w-full">Order Card</Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Security Tab Content */}
            <TabsContent value="security" className="space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Shield className="h-5 w-5 mr-2" />
                      Security Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className={`flex items-center justify-between p-4 rounded-lg border ${twoFactorOn ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-200"}`}>
                      <div className="flex items-center space-x-3">
                        {twoFactorOn
                          ? <CheckCircle className="h-5 w-5 text-green-600" />
                          : <XCircle className="h-5 w-5 text-amber-600" />}
                        <div>
                          <p className={`font-medium ${twoFactorOn ? "text-green-900" : "text-amber-900"}`}>Two-Factor Authentication</p>
                          <p className={`text-sm ${twoFactorOn ? "text-green-700" : "text-amber-700"}`}>
                            {twoFactorOn ? "Your account is secured with 2FA" : "Not enabled — add an extra layer of security"}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => { setTwofaSetup(null); setTwofaCode(""); setShow2faDialog(true); }}
                      >
                        {twoFactorOn ? "Manage" : "Enable"}
                      </Button>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <div className="flex items-center space-x-3">
                        <Key className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="font-medium text-blue-900">Password</p>
                          <p className="text-sm text-blue-700">{passwordLabel}</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" onClick={() => setIsProfileModalOpen(true)}>Change</Button>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-center space-x-3">
                        <Fingerprint className="h-5 w-5 text-gray-600" />
                        <div>
                          <p className="font-medium text-gray-900">Biometric Login</p>
                          <p className="text-sm text-gray-700">
                            {hasPasskey ? "Passkey registered — sign in with biometrics" : "Enable fingerprint or face recognition"}
                          </p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" disabled={biometricBusy} onClick={handleBiometric}>
                        {biometricBusy ? "Working..." : hasPasskey ? "Remove" : "Setup"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Security Score</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center mb-6">
                      <div className={`text-6xl font-bold mb-2 ${securityScore >= 80 ? "text-green-600" : securityScore >= 50 ? "text-amber-600" : "text-red-600"}`}>
                        {securityScore}%
                      </div>
                      <p className="text-gray-600">
                        {securityScore >= 80 ? "Excellent Security" : securityScore >= 50 ? "Good Security" : "Needs Attention"}
                      </p>
                    </div>
                    <Progress value={securityScore} className="mb-4" />
                    <div className="space-y-2 text-sm">
                      <div className={`flex items-center ${twoFactorOn ? "text-green-600" : "text-gray-500"}`}>
                        {twoFactorOn ? <CheckCircle className="h-4 w-4 mr-2" /> : <XCircle className="h-4 w-4 mr-2" />}
                        Two-factor authentication {twoFactorOn ? "enabled" : "not enabled"}
                      </div>
                      <div className={`flex items-center ${hasPasskey ? "text-green-600" : "text-gray-500"}`}>
                        {hasPasskey ? <CheckCircle className="h-4 w-4 mr-2" /> : <XCircle className="h-4 w-4 mr-2" />}
                        Biometric passkey {hasPasskey ? "registered" : "not registered"}
                      </div>
                      <div className={`flex items-center ${passwordDays !== null && passwordDays <= 90 ? "text-green-600" : "text-gray-500"}`}>
                        {passwordDays !== null && passwordDays <= 90 ? <CheckCircle className="h-4 w-4 mr-2" /> : <XCircle className="h-4 w-4 mr-2" />}
                        Password changed within 90 days
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Crypto Tab Content */}
            <TabsContent value="crypto" className="space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                <Card className="bg-gradient-to-br from-orange-500 to-yellow-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <Bitcoin className="h-8 w-8" />
                      <Badge variant="secondary" className="text-orange-600">BTC</Badge>
                    </div>
                    <h3 className="text-2xl font-bold mb-2">0.05847 BTC</h3>
                    <p className="text-orange-100 mb-4">≈ {formatCurrency(6125.50)}</p>
                    <div className="flex items-center text-green-300">
                      <TrendingUp className="h-4 w-4 mr-1" />
                      <span className="text-sm font-semibold">+2.1% (24h)</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-blue-600 to-purple-600 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                        <span className="text-sm font-bold">ETH</span>
                      </div>
                      <Badge variant="secondary" className="text-blue-600">ETH</Badge>
                    </div>
                    <h3 className="text-2xl font-bold mb-2">1.23 ETH</h3>
                    <p className="text-blue-100 mb-4">≈ {formatCurrency(4102.30)}</p>
                    <div className="flex items-center text-green-300">
                      <TrendingUp className="h-4 w-4 mr-1" />
                      <span className="text-sm font-semibold">+5.8% (24h)</span>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Plus className="h-5 w-5 mr-2" />
                      Buy Crypto
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">Start your crypto journey with Capital Bankers</p>
                    <Button className="w-full">Buy Crypto</Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Analytics Tab Content */}
            <TabsContent value="analytics" className="space-y-4 sm:space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <PieChart className="h-5 w-5 mr-2" />
                      Spending Categories
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                          <span className="text-sm">Transfers</span>
                        </div>
                        <span className="text-sm font-semibold">45%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                          <span className="text-sm">Bills & Utilities</span>
                        </div>
                        <span className="text-sm font-semibold">30%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-4 h-4 bg-purple-500 rounded-full"></div>
                          <span className="text-sm">Shopping</span>
                        </div>
                        <span className="text-sm font-semibold">15%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="w-4 h-4 bg-orange-500 rounded-full"></div>
                          <span className="text-sm">Other</span>
                        </div>
                        <span className="text-sm font-semibold">10%</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <TrendingUp className="h-5 w-5 mr-2" />
                      Account Growth
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-green-600 mb-2">+12.8%</div>
                        <p className="text-gray-600">This Year</p>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <p className="text-sm text-gray-500">This Month</p>
                          <p className="font-semibold text-green-600">+2.5%</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">This Week</p>
                          <p className="font-semibold text-blue-600">+0.8%</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Today</p>
                          <p className="font-semibold text-purple-600">+0.1%</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Two-Factor Authentication Modal */}
      <Dialog open={show2faDialog} onOpenChange={(open) => { setShow2faDialog(open); if (!open) { setTwofaSetup(null); setTwofaCode(""); } }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Two-Factor Authentication</DialogTitle>
            <DialogDescription>
              {twoFactorOn
                ? "2FA is enabled on your account. Enter your current authenticator code to disable it."
                : "Add an authenticator app (Google Authenticator, Authy, etc.) for an extra layer of security at sign-in."}
            </DialogDescription>
          </DialogHeader>
          {twoFactorOn ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="disable-2fa-code">Current authenticator code</Label>
                <Input
                  id="disable-2fa-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="000000"
                  value={twofaCode}
                  onChange={(e) => setTwofaCode(e.target.value.replace(/\D/g, ""))}
                  className="text-center text-lg tracking-[0.3em]"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setShow2faDialog(false)}>Cancel</Button>
                <Button
                  variant="destructive"
                  disabled={twofaCode.length < 6}
                  onClick={handle2faDisable}
                >
                  Disable 2FA
                </Button>
              </div>
            </div>
          ) : twofaSetup ? (
            <div className="space-y-4">
              <div className="text-center">
                <img src={twofaSetup.qrCode} alt="2FA QR code — scan with your authenticator app" className="mx-auto w-44 h-44 border rounded-lg" />
                <p className="text-xs text-gray-500 mt-3">
                  Or enter this secret manually:{" "}
                  <span className="font-mono font-medium break-all text-gray-700">{twofaSetup.secret}</span>
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="enable-2fa-code">Verification code</Label>
                <Input
                  id="enable-2fa-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="000000"
                  value={twofaCode}
                  onChange={(e) => setTwofaCode(e.target.value.replace(/\D/g, ""))}
                  className="text-center text-lg tracking-[0.3em]"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setShow2faDialog(false)}>Cancel</Button>
                <Button disabled={twofaCode.length < 6} onClick={handle2faVerify}>
                  Verify &amp; Enable
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                You'll scan a QR code with your authenticator app, then confirm a 6-digit code.
                From then on, signing in requires both your password and that code.
              </p>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setShow2faDialog(false)}>Cancel</Button>
                <Button onClick={handle2faSetup}>Set up authenticator app</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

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