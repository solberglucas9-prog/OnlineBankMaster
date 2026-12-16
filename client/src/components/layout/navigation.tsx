import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuLabel } from "@/components/ui/dropdown-menu";
import { User, ChevronDown, LogOut, Menu, X, Home, CreditCard, Send, Globe, Shield, TrendingUp, BarChart3, Brain, Banknote, PiggyBank, Settings, Target, Bell, Receipt } from "lucide-react";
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
        <div className="flex justify-between items-center gap-3 h-16">
          <div className="flex items-center shrink-0 min-w-0">
            <Link href="/dashboard">
              <a className="group flex items-center transition-all duration-300 hover:scale-105">
                {/* Ultra-Professional Corporate Logo */}
                <div className="relative mr-4">
                  <svg
                    width="48"
                    height="48"
                    viewBox="0 0 48 48"
                    className="transition-all duration-300 group-hover:drop-shadow-xl"
                  >
                    {/* Background Circle */}
                    <defs>
                      <linearGradient id="bgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#1e40af" />
                        <stop offset="50%" stopColor="#3730a3" />
                        <stop offset="100%" stopColor="#581c87" />
                      </linearGradient>
                      <linearGradient id="accentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#d97706" />
                      </linearGradient>
                      <linearGradient id="symbolGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#ffffff" />
                        <stop offset="100%" stopColor="#f1f5f9" />
                      </linearGradient>
                    </defs>
                    
                    {/* Main Circle Background */}
                    <circle
                      cx="24"
                      cy="24"
                      r="23"
                      fill="url(#bgGradient)"
                      stroke="#1e293b"
                      strokeWidth="0.5"
                      className="group-hover:drop-shadow-lg transition-all duration-300"
                    />
                    
                    {/* Inner Circle */}
                    <circle
                      cx="24"
                      cy="24"
                      r="18"
                      fill="none"
                      stroke="url(#symbolGradient)"
                      strokeWidth="0.8"
                      opacity="0.3"
                    />
                    
                    {/* Central Diamond Symbol */}
                    <g transform="translate(24,24)">
                      {/* Main Diamond */}
                      <path
                        d="M-8,-6 L0,-12 L8,-6 L6,0 L8,6 L0,12 L-8,6 L-6,0 Z"
                        fill="url(#symbolGradient)"
                        className="group-hover:fill-white transition-all duration-300"
                      />
                      
                      {/* Inner Lines */}
                      <path
                        d="M-4,-3 L0,-6 L4,-3 L3,0 L4,3 L0,6 L-4,3 L-3,0 Z"
                        fill="none"
                        stroke="url(#bgGradient)"
                        strokeWidth="0.8"
                      />
                      
                      {/* Center Accent */}
                      <circle
                        cx="0"
                        cy="0"
                        r="2"
                        fill="url(#accentGradient)"
                        className="group-hover:r-2.5 transition-all duration-300"
                      />
                    </g>
                    
                    {/* Outer Decorative Elements */}
                    <circle cx="12" cy="8" r="1" fill="url(#accentGradient)" opacity="0.6" className="group-hover:opacity-100 transition-opacity duration-300" />
                    <circle cx="36" cy="40" r="1" fill="url(#accentGradient)" opacity="0.6" className="group-hover:opacity-100 transition-opacity duration-300" />
                    <circle cx="8" cy="36" r="0.8" fill="url(#symbolGradient)" opacity="0.4" className="group-hover:opacity-80 transition-opacity duration-300" />
                    <circle cx="40" cy="12" r="0.8" fill="url(#symbolGradient)" opacity="0.4" className="group-hover:opacity-80 transition-opacity duration-300" />
                  </svg>
                  
                  {/* Glow Effect */}
                  <div className="absolute -inset-2 bg-gradient-to-br from-blue-600/20 via-indigo-600/20 to-purple-600/20 rounded-full opacity-0 group-hover:opacity-100 blur-lg transition-all duration-500"></div>
                </div>
                
                {/* Premium Corporate Typography */}
                <div className="flex flex-col">
                  <div className="flex items-baseline space-x-1.5">
                    <span className="text-xl xl:text-2xl font-black whitespace-nowrap bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent group-hover:from-blue-800 group-hover:via-indigo-800 group-hover:to-purple-800 transition-all duration-300 tracking-tight">
                      CAPITAL
                    </span>
                    <span className="text-xl xl:text-2xl font-black whitespace-nowrap bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 bg-clip-text text-transparent group-hover:from-purple-800 group-hover:via-blue-800 group-hover:to-indigo-800 transition-all duration-300 tracking-tight">
                      BANKERS
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 mt-1">
                    <div className="w-5 h-0.5 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"></div>
                    <span className="text-xs font-bold text-slate-600 tracking-[0.25em] group-hover:text-blue-700 transition-colors duration-300">
                      PRIVATE WEALTH
                    </span>
                    <div className="w-5 h-0.5 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full"></div>
                  </div>
                </div>
              </a>
            </Link>
          </div>

          {/* Desktop Navigation - Professional Executive Dropdowns */}
          <div className="hidden lg:flex flex-1 min-w-0 items-center gap-0.5 overflow-x-auto px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {navigationGroups.map((group) => (
              <DropdownMenu key={group.label}>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="group relative flex items-center space-x-1.5 px-3 py-2 xl:px-4 xl:py-2.5 text-[13px] xl:text-sm font-bold text-slate-800 hover:text-blue-700 transition-all duration-300 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 rounded-xl border border-slate-200/30 hover:border-blue-300/60 shadow-sm hover:shadow-lg hover:shadow-blue-500/10 whitespace-nowrap shrink-0"
                  >
                    <div className="relative">
                      {group.icon}
                      <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded opacity-0 group-hover:opacity-20 blur transition-opacity duration-300"></div>
                    </div>
                    <span className="tracking-wide">{group.label}</span>
                    <ChevronDown className="h-4 w-4 transition-transform duration-300 group-hover:rotate-180 text-blue-600" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent 
                  align="start" 
                  className="w-80 bg-white/98 backdrop-blur-xl border border-slate-200/80 shadow-2xl shadow-slate-900/15 rounded-2xl overflow-hidden"
                  sideOffset={8}
                >
                  <DropdownMenuLabel className="font-black text-slate-800 text-lg px-6 py-4 bg-gradient-to-r from-slate-50 via-blue-50/70 to-indigo-50/70 border-b border-slate-200/60">
                    <div className="flex items-center space-x-2">
                      <div className="p-1.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg">
                        {group.icon}
                        <span className="sr-only">{group.label}</span>
                      </div>
                      <span className="bg-gradient-to-r from-slate-800 to-blue-800 bg-clip-text text-transparent">
                        {group.label}
                      </span>
                    </div>
                  </DropdownMenuLabel>
                  <div className="p-3 space-y-2">
                    {group.items.map((item) => (
                      <DropdownMenuItem key={item.href} asChild className="p-0">
                        <Link href={item.href}>
                          <a className={`group flex items-center space-x-4 w-full px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-300 border ${
                            isActive(item.href) 
                              ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-xl shadow-blue-500/30 border-blue-400/30 transform scale-[1.02]' 
                              : 'text-slate-700 hover:text-blue-700 hover:bg-gradient-to-r hover:from-blue-50/80 hover:to-indigo-50/60 hover:shadow-lg hover:shadow-blue-500/15 border-transparent hover:border-blue-200/40 hover:transform hover:scale-[1.01]'
                          }`}>
                            <div className="relative flex-shrink-0">
                              <div className={`p-2 rounded-lg transition-all duration-300 ${
                                isActive(item.href) 
                                  ? 'bg-white/20 shadow-lg' 
                                  : 'bg-blue-50/50 group-hover:bg-blue-100/70 group-hover:shadow-md'
                              }`}>
                                {item.icon}
                              </div>
                              <div className={`absolute -inset-1 rounded-lg transition-opacity duration-300 ${
                                isActive(item.href) 
                                  ? 'bg-white/30 opacity-100 blur-sm' 
                                  : 'bg-blue-500 opacity-0 group-hover:opacity-20 blur-sm'
                              }`}></div>
                            </div>
                            <span className="tracking-wide flex-grow">{item.label}</span>
                            {isActive(item.href) && (
                              <div className="w-2 h-2 bg-white rounded-full shadow-sm"></div>
                            )}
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
                    className="group relative flex items-center space-x-1.5 px-3 py-2 xl:px-4 text-[13px] xl:text-sm font-semibold text-amber-700 hover:text-amber-800 transition-all duration-300 hover:bg-gradient-to-r hover:from-amber-50/50 hover:to-orange-50/50 rounded-lg border border-transparent hover:border-amber-200/50 whitespace-nowrap shrink-0"
                  >
                    <div className="relative">
                      <Settings className="h-4 w-4" />
                      <div className="absolute -inset-1 bg-gradient-to-r from-amber-500 to-orange-500 rounded opacity-0 group-hover:opacity-20 blur transition-opacity duration-300"></div>
                    </div>
                    <span className="tracking-wide">Admin</span>
                    <ChevronDown className="h-4 w-4 transition-transform duration-300 group-hover:rotate-180 text-amber-600" />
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
          <div className="flex items-center gap-3 shrink-0">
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