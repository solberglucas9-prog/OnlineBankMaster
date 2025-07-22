import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { 
  University, 
  User, 
  ChevronDown, 
  LogOut,
  Menu,
  X,
  Home,
  CreditCard,
  Send,
  Globe,
  Shield,
  TrendingUp,
  BarChart3,
  Brain,
  Banknote,
  PiggyBank,
  Settings,
  Target,
  Bell,
  Receipt
} from "lucide-react";
import { formatDateTime } from "@/lib/auth";

export function Navigation() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigationGroups = [
    {
      label: "Banking",
      icon: <Home className="h-4 w-4" />,
      items: [
        { href: "/dashboard", label: "Dashboard", icon: <Home className="h-4 w-4" /> },
        { href: "/features", label: "All Features", icon: <BarChart3 className="h-4 w-4" /> },
        { href: "/accounts", label: "Accounts", icon: <Banknote className="h-4 w-4" /> },
        { href: "/statements", label: "Statements", icon: <BarChart3 className="h-4 w-4" /> },
      ]
    },
    {
      label: "Payments",
      icon: <Send className="h-4 w-4" />,
      items: [
        { href: "/transfers", label: "Transfer", icon: <Send className="h-4 w-4" /> },
        { href: "/wire-transfers", label: "Wire Transfers", icon: <Send className="h-4 w-4" /> },
        { href: "/international-transfers", label: "International", icon: <Globe className="h-4 w-4" /> },
        { href: "/bills", label: "Pay Bills", icon: <CreditCard className="h-4 w-4" /> },
      ]
    },
    {
      label: "Cards & Crypto",
      icon: <CreditCard className="h-4 w-4" />,
      items: [
        { href: "/cards", label: "Debit Cards", icon: <CreditCard className="h-4 w-4" /> },
        { href: "/crypto", label: "Cryptocurrency", icon: <TrendingUp className="h-4 w-4" /> },
        { href: "/crypto-portfolio", label: "Crypto Portfolio", icon: <TrendingUp className="h-4 w-4" /> },
      ]
    },
    {
      label: "Wealth & Insights",
      icon: <TrendingUp className="h-4 w-4" />,
      items: [
        { href: "/investments-advanced", label: "Investments", icon: <TrendingUp className="h-4 w-4" /> },
        { href: "/loans", label: "Loans", icon: <PiggyBank className="h-4 w-4" /> },
        { href: "/advanced-analytics", label: "Analytics", icon: <BarChart3 className="h-4 w-4" /> },
        { href: "/ai-financial-coach", label: "AI Coach", icon: <Brain className="h-4 w-4" /> },
      ]
    },
    {
      label: "Advanced Banking",
      icon: <BarChart3 className="h-4 w-4" />,
      items: [
        { href: "/security-center", label: "Security Center", icon: <Shield className="h-4 w-4" /> },
        { href: "/financial-health", label: "Financial Health", icon: <TrendingUp className="h-4 w-4" /> },
        { href: "/enhanced-loan-management", label: "Loan Center", icon: <PiggyBank className="h-4 w-4" /> },
        { href: "/credit-cards-advanced", label: "Credit Cards", icon: <CreditCard className="h-4 w-4" /> },
        { href: "/enhanced-investment-portfolio", label: "Investments", icon: <TrendingUp className="h-4 w-4" /> },
        { href: "/goals", label: "Goal Tracking", icon: <TrendingUp className="h-4 w-4" /> },
        { href: "/learning", label: "Learning Center", icon: <Brain className="h-4 w-4" /> },
      ]
    },
    {
      label: "Enhanced Features",
      icon: <Settings className="h-4 w-4" />,
      items: [
        { href: "/advanced-analytics", label: "Advanced Analytics", icon: <BarChart3 className="h-4 w-4" /> },
        { href: "/animated-credit-score", label: "Credit Score", icon: <TrendingUp className="h-4 w-4" /> },
        { href: "/social-sharing", label: "Social Sharing", icon: <Send className="h-4 w-4" /> },
        { href: "/enhanced-investment-portfolio", label: "Enhanced Investments", icon: <TrendingUp className="h-4 w-4" /> },
        { href: "/enhanced-loan-management", label: "Enhanced Loans", icon: <PiggyBank className="h-4 w-4" /> },
      ]
    },
    {
      label: "Advanced Functions",
      icon: <Brain className="h-4 w-4" />,
      items: [
        { href: "/ai-financial-advisor-advanced", label: "AI Financial Advisor", icon: <Brain className="h-4 w-4" /> },
        { href: "/smart-budgeting", label: "Smart Budgeting", icon: <Target className="h-4 w-4" /> },
        { href: "/advanced-fraud-detection", label: "Fraud Detection", icon: <Shield className="h-4 w-4" /> },
        { href: "/real-time-notifications", label: "Live Notifications", icon: <Bell className="h-4 w-4" /> },
        { href: "/expense-tracking", label: "Expense Tracking", icon: <Receipt className="h-4 w-4" /> },
      ]
    },
    {
      label: "Security",
      icon: <Shield className="h-4 w-4" />,
      items: [
        { href: "/security-dashboard", label: "Security Center", icon: <Shield className="h-4 w-4" /> },
        { href: "/kyc-verification", label: "KYC Verification", icon: <Shield className="h-4 w-4" /> },
      ]
    }
  ];

  // Add admin link if user has admin role
  const adminItems = user?.role === 'admin' || user?.role === 'super_admin' ? [
    { href: "/admin", label: "Admin Panel" },
    { href: "/admin/approvals", label: "Approvals" },
  ] : [];

  const isActive = (path: string) => location === path;

  if (!user) return null;

  return (
    <nav className="bg-gradient-to-r from-slate-50 via-white to-slate-50 border-b border-slate-200/60 sticky top-0 z-50 backdrop-blur-md shadow-lg shadow-slate-900/5">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 via-transparent to-indigo-600/5"></div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/dashboard">
              <a className="group flex items-center transition-all duration-300 hover:scale-105">
                {/* Advanced Professional Logo */}
                <div className="relative mr-4">
                  {/* Outer Ring with Gradient */}
                  <div className="relative w-12 h-12 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-xl shadow-lg shadow-blue-500/25 group-hover:shadow-xl group-hover:shadow-blue-500/30 transition-all duration-300">
                    {/* Inner Geometric Pattern */}
                    <div className="absolute inset-1 bg-gradient-to-br from-white to-blue-50 rounded-lg flex items-center justify-center">
                      {/* Central Banking Symbol */}
                      <div className="relative">
                        {/* Main Building Structure */}
                        <div className="w-6 h-6 relative">
                          {/* Base Foundation */}
                          <div className="absolute bottom-0 w-full h-1 bg-gradient-to-r from-blue-700 to-indigo-700 rounded-sm"></div>
                          {/* Main Pillars */}
                          <div className="absolute bottom-1 left-0 w-1 h-4 bg-gradient-to-t from-blue-600 to-blue-500 rounded-t-sm"></div>
                          <div className="absolute bottom-1 left-2 w-1 h-5 bg-gradient-to-t from-indigo-600 to-indigo-500 rounded-t-sm"></div>
                          <div className="absolute bottom-1 left-4 w-1 h-4 bg-gradient-to-t from-purple-600 to-purple-500 rounded-t-sm"></div>
                          <div className="absolute bottom-1 right-0 w-1 h-3 bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-sm"></div>
                          {/* Top Crown */}
                          <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-3 h-1 bg-gradient-to-r from-amber-500 to-yellow-500 rounded-full shadow-sm"></div>
                        </div>
                      </div>
                    </div>
                    {/* Glow Effect */}
                    <div className="absolute -inset-1 bg-gradient-to-br from-blue-600/20 via-indigo-600/20 to-purple-600/20 rounded-xl opacity-0 group-hover:opacity-100 blur-sm transition-all duration-500"></div>
                  </div>
                  {/* Floating Elements */}
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-gradient-to-br from-amber-400 to-yellow-500 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-700 delay-100"></div>
                  <div className="absolute -bottom-1 -left-1 w-1.5 h-1.5 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-700 delay-200"></div>
                </div>
                
                {/* Enhanced Typography */}
                <div className="flex flex-col">
                  <div className="flex items-baseline space-x-1">
                    <span className="text-2xl font-black bg-gradient-to-r from-slate-800 via-blue-800 to-indigo-800 bg-clip-text text-transparent group-hover:from-blue-700 group-hover:via-indigo-700 group-hover:to-purple-700 transition-all duration-300 tracking-tight">
                      Capital
                    </span>
                    <span className="text-2xl font-black bg-gradient-to-r from-indigo-800 via-purple-800 to-slate-800 bg-clip-text text-transparent group-hover:from-purple-700 group-hover:via-blue-700 group-hover:to-indigo-700 transition-all duration-300 tracking-tight">
                      Bankers
                    </span>
                  </div>
                  <div className="flex items-center space-x-1 mt-0.5">
                    <div className="w-4 h-px bg-gradient-to-r from-blue-500 to-indigo-500"></div>
                    <span className="text-xs font-bold text-slate-600 tracking-[0.2em] group-hover:text-blue-600 transition-colors duration-300">
                      EXECUTIVE
                    </span>
                    <span className="text-xs font-light text-slate-500 tracking-[0.15em]">
                      BANKING
                    </span>
                    <div className="w-4 h-px bg-gradient-to-r from-indigo-500 to-purple-500"></div>
                  </div>
                </div>
              </a>
            </Link>
          </div>

          {/* Desktop Navigation - Professional Executive Dropdowns */}
          <div className="hidden lg:flex items-center space-x-1">
            {navigationGroups.map((group) => (
              <DropdownMenu key={group.label}>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="group relative flex items-center space-x-2 px-4 py-2 text-sm font-semibold text-slate-700 hover:text-blue-700 transition-all duration-300 hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-indigo-50/50 rounded-lg border border-transparent hover:border-blue-200/50"
                  >
                    <div className="relative">
                      {group.icon}
                      <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded opacity-0 group-hover:opacity-20 blur transition-opacity duration-300"></div>
                    </div>
                    <span className="tracking-wide">{group.label}</span>
                    <ChevronDown className="h-3 w-3 transition-transform duration-300 group-hover:rotate-180" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent 
                  align="start" 
                  className="w-64 bg-white/95 backdrop-blur-lg border border-slate-200/60 shadow-2xl shadow-slate-900/10 rounded-xl"
                >
                  <DropdownMenuLabel className="font-bold text-slate-800 text-base px-4 py-3 bg-gradient-to-r from-slate-50 to-blue-50/50 rounded-t-xl border-b border-slate-100">
                    {group.label}
                  </DropdownMenuLabel>
                  <div className="p-2 space-y-1">
                    {group.items.map((item) => (
                      <DropdownMenuItem key={item.href} asChild className="p-0">
                        <Link href={item.href}>
                          <a className={`group flex items-center space-x-3 w-full px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                            isActive(item.href) 
                              ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg shadow-blue-500/25' 
                              : 'text-slate-700 hover:text-blue-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50/50 hover:shadow-md hover:shadow-blue-500/10'
                          }`}>
                            <div className="relative">
                              {item.icon}
                              <div className={`absolute -inset-1 rounded transition-opacity duration-300 ${
                                isActive(item.href) 
                                  ? 'bg-white/20 opacity-100 blur-sm' 
                                  : 'bg-blue-500 opacity-0 group-hover:opacity-10 blur-sm'
                              }`}></div>
                            </div>
                            <span className="tracking-wide">{item.label}</span>
                          </a>
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            ))}
            
            {/* Executive Admin Menu */}
            {adminItems.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="group relative flex items-center space-x-2 px-4 py-2 text-sm font-semibold text-amber-700 hover:text-amber-800 transition-all duration-300 hover:bg-gradient-to-r hover:from-amber-50/50 hover:to-orange-50/50 rounded-lg border border-transparent hover:border-amber-200/50"
                  >
                    <div className="relative">
                      <Settings className="h-4 w-4" />
                      <div className="absolute -inset-1 bg-gradient-to-r from-amber-500 to-orange-500 rounded opacity-0 group-hover:opacity-20 blur transition-opacity duration-300"></div>
                    </div>
                    <span className="tracking-wide">Admin</span>
                    <ChevronDown className="h-3 w-3 transition-transform duration-300 group-hover:rotate-180" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent 
                  align="start" 
                  className="w-64 bg-white/95 backdrop-blur-lg border border-slate-200/60 shadow-2xl shadow-slate-900/10 rounded-xl"
                >
                  <DropdownMenuLabel className="font-bold text-slate-800 text-base px-4 py-3 bg-gradient-to-r from-amber-50 to-orange-50/50 rounded-t-xl border-b border-slate-100">
                    Executive Administration
                  </DropdownMenuLabel>
                  <div className="p-2 space-y-1">
                    {adminItems.map((item) => (
                      <DropdownMenuItem key={item.href} asChild className="p-0">
                        <Link href={item.href}>
                          <a className={`group flex items-center space-x-3 w-full px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                            isActive(item.href) 
                              ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25' 
                              : 'text-slate-700 hover:text-amber-700 hover:bg-gradient-to-r hover:from-amber-50 hover:to-orange-50/50 hover:shadow-md hover:shadow-amber-500/10'
                          }`}>
                            <div className="relative">
                              <Settings className="h-4 w-4" />
                              <div className={`absolute -inset-1 rounded transition-opacity duration-300 ${
                                isActive(item.href) 
                                  ? 'bg-white/20 opacity-100 blur-sm' 
                                  : 'bg-amber-500 opacity-0 group-hover:opacity-10 blur-sm'
                              }`}></div>
                            </div>
                            <span className="tracking-wide">{item.label}</span>
                          </a>
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {/* Executive User Menu */}
          <div className="flex items-center space-x-6">
            <div className="hidden md:block">
              <div className="text-right">
                <div className="text-sm font-semibold text-slate-700">
                  Welcome back, {user?.firstName}
                </div>
                <div className="text-xs text-slate-500 font-medium tracking-wide">
                  EXECUTIVE MEMBER
                </div>
              </div>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="group relative flex items-center space-x-3 px-4 py-2 bg-gradient-to-r from-slate-50 to-blue-50/50 border border-slate-200/60 rounded-lg hover:from-blue-50 hover:to-indigo-50 hover:border-blue-300/50 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10"
                >
                  <div className="relative">
                    <div className="h-8 w-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/25">
                      <User className="h-4 w-4 text-white" />
                    </div>
                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full opacity-0 group-hover:opacity-20 blur transition-opacity duration-300"></div>
                  </div>
                  <div className="hidden sm:block text-left">
                    <div className="text-sm font-semibold text-slate-700 group-hover:text-blue-700 transition-colors duration-300">
                      {user?.firstName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {user?.role === 'admin' || user?.role === 'super_admin' ? 'Administrator' : 'Member'}
                    </div>
                  </div>
                  <ChevronDown className="h-3 w-3 text-slate-500 transition-all duration-300 group-hover:rotate-180 group-hover:text-blue-600" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent 
                align="end" 
                className="w-72 bg-white/95 backdrop-blur-lg border border-slate-200/60 shadow-2xl shadow-slate-900/10 rounded-xl"
              >
                <div className="px-4 py-4 bg-gradient-to-r from-slate-50 to-blue-50/50 rounded-t-xl border-b border-slate-100">
                  <div className="flex items-center space-x-3">
                    <div className="h-12 w-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full flex items-center justify-center shadow-lg shadow-blue-500/25">
                      <User className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-800">{user?.firstName} {user?.lastName}</div>
                      <div className="text-sm text-slate-600">{user?.email}</div>
                      <div className="text-xs text-slate-500 font-medium tracking-wide mt-1">
                        {user?.role === 'admin' || user?.role === 'super_admin' ? 'ADMINISTRATOR' : 'EXECUTIVE MEMBER'}
                      </div>
                    </div>
                  </div>
                  {user?.lastLogin && (
                    <div className="mt-3 text-xs text-slate-500 bg-white/50 rounded-lg px-3 py-2">
                      Last login: {formatDateTime(user.lastLogin)}
                    </div>
                  )}
                </div>
                <div className="p-2">
                  <DropdownMenuItem 
                    onClick={() => logout()}
                    className="flex items-center space-x-3 px-4 py-3 rounded-lg text-red-600 hover:text-red-700 hover:bg-red-50 transition-all duration-300 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="font-medium">Sign out</span>
                  </DropdownMenuItem>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Executive Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden relative group p-3 bg-gradient-to-r from-slate-50 to-blue-50/50 border border-slate-200/60 rounded-lg hover:from-blue-50 hover:to-indigo-50 hover:border-blue-300/50 transition-all duration-300"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg opacity-0 group-hover:opacity-10 blur transition-opacity duration-300"></div>
              {isMobileMenuOpen ? (
                <X className="h-5 w-5 text-slate-700 group-hover:text-blue-700 transition-colors duration-300" />
              ) : (
                <Menu className="h-5 w-5 text-slate-700 group-hover:text-blue-700 transition-colors duration-300" />
              )}
            </Button>
          </div>
        </div>

        {/* Executive Mobile Navigation - Premium Organized Design */}
        {isMobileMenuOpen && (
          <div className="lg:hidden">
            <div className="absolute top-full left-0 right-0 bg-white/95 backdrop-blur-lg border-b border-slate-200/60 shadow-2xl shadow-slate-900/10">
              <div className="px-4 py-6 space-y-6 max-h-screen overflow-y-auto">
                {navigationGroups.map((group) => (
                  <div key={group.label} className="space-y-3">
                    <div className="flex items-center space-x-2 px-2 py-1 bg-gradient-to-r from-slate-100 to-blue-50/50 rounded-lg">
                      <div className="relative">
                        {group.icon}
                        <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded opacity-10 blur"></div>
                      </div>
                      <span className="text-sm font-bold text-slate-800 tracking-wide">
                        {group.label}
                      </span>
                    </div>
                    <div className="space-y-1 pl-2">
                      {group.items.map((item) => (
                        <Link key={item.href} href={item.href}>
                          <a 
                            className={`group flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                              isActive(item.href)
                                ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg shadow-blue-500/25 border-l-4 border-white/30'
                                : 'text-slate-700 hover:text-blue-700 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50/50 hover:shadow-md hover:shadow-blue-500/10'
                            }`}
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <div className="relative">
                              {item.icon}
                              <div className={`absolute -inset-1 rounded transition-opacity duration-300 ${
                                isActive(item.href) 
                                  ? 'bg-white/20 opacity-100 blur-sm' 
                                  : 'bg-blue-500 opacity-0 group-hover:opacity-10 blur-sm'
                              }`}></div>
                            </div>
                            <span className="tracking-wide">{item.label}</span>
                          </a>
                        </Link>
                      ))}
                    </div>
                  </div>
                ))}
                
                {/* Executive Admin Section for Mobile */}
                {adminItems.length > 0 && (
                  <div className="space-y-3 border-t border-slate-200/60 pt-6">
                    <div className="flex items-center space-x-2 px-2 py-1 bg-gradient-to-r from-amber-100 to-orange-50/50 rounded-lg">
                      <div className="relative">
                        <Settings className="h-4 w-4" />
                        <div className="absolute -inset-1 bg-gradient-to-r from-amber-500 to-orange-500 rounded opacity-10 blur"></div>
                      </div>
                      <span className="text-sm font-bold text-slate-800 tracking-wide">
                        Executive Administration
                      </span>
                    </div>
                    <div className="space-y-1 pl-2">
                      {adminItems.map((item) => (
                        <Link key={item.href} href={item.href}>
                          <a 
                            className={`group flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 ${
                              isActive(item.href)
                                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/25 border-l-4 border-white/30'
                                : 'text-slate-700 hover:text-amber-700 hover:bg-gradient-to-r hover:from-amber-50 hover:to-orange-50/50 hover:shadow-md hover:shadow-amber-500/10'
                            }`}
                            onClick={() => setIsMobileMenuOpen(false)}
                          >
                            <div className="relative">
                              <Settings className="h-4 w-4" />
                              <div className={`absolute -inset-1 rounded transition-opacity duration-300 ${
                                isActive(item.href) 
                                  ? 'bg-white/20 opacity-100 blur-sm' 
                                  : 'bg-amber-500 opacity-0 group-hover:opacity-10 blur-sm'
                              }`}></div>
                            </div>
                            <span className="tracking-wide">{item.label}</span>
                          </a>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}