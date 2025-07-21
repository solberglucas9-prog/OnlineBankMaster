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
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/dashboard">
              <a className="flex items-center">
                <University className="h-8 w-8 text-blue-600 mr-3" />
                <span className="text-xl font-bold text-gray-900">Capital Bankers</span>
              </a>
            </Link>
          </div>

          {/* Desktop Navigation - Grouped Dropdowns */}
          <div className="hidden lg:flex items-center space-x-2">
            {navigationGroups.map((group) => (
              <DropdownMenu key={group.label}>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center space-x-1 px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600">
                    {group.icon}
                    <span>{group.label}</span>
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  <DropdownMenuLabel className="font-semibold text-gray-900">
                    {group.label}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {group.items.map((item) => (
                    <DropdownMenuItem key={item.href} asChild>
                      <Link href={item.href}>
                        <span className={`flex items-center space-x-2 w-full ${
                          isActive(item.href) ? 'bg-blue-50 text-blue-600' : ''
                        }`}>
                          {item.icon}
                          <span>{item.label}</span>
                        </span>
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ))}
            
            {/* Admin Menu */}
            {adminItems.length > 0 && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center space-x-1 px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600">
                    <Settings className="h-4 w-4" />
                    <span>Admin</span>
                    <ChevronDown className="h-3 w-3" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  <DropdownMenuLabel className="font-semibold text-gray-900">
                    Administration
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {adminItems.map((item) => (
                    <DropdownMenuItem key={item.href} asChild>
                      <Link href={item.href}>
                        <a className={`flex items-center space-x-2 w-full ${
                          isActive(item.href) ? 'bg-blue-50 text-blue-600' : ''
                        }`}>
                          <Settings className="h-4 w-4" />
                          <span>{item.label}</span>
                        </a>
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            <div className="hidden md:block text-sm text-gray-600">
              Welcome, {user?.firstName} {user?.lastName}
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center space-x-2">
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">{user?.firstName}</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="px-3 py-2 text-sm">
                  <div className="font-medium">{user?.firstName} {user?.lastName}</div>
                  <div className="text-gray-500">{user?.email}</div>
                  {user?.lastLogin && (
                    <div className="text-xs text-gray-400 mt-1">
                      Last login: {formatDateTime(user.lastLogin)}
                    </div>
                  )}
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => logout()}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile menu button */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation - Organized by Groups */}
        {isMobileMenuOpen && (
          <div className="lg:hidden">
            <div className="px-2 pt-2 pb-3 space-y-3 bg-gray-50 border-t max-h-screen overflow-y-auto">
              {navigationGroups.map((group) => (
                <div key={group.label} className="space-y-1">
                  <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    {group.label}
                  </div>
                  {group.items.map((item) => (
                    <Link key={item.href} href={item.href}>
                      <a 
                        className={`flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                          isActive(item.href)
                            ? 'bg-blue-50 text-blue-600 border-l-4 border-blue-600'
                            : 'text-gray-700 hover:text-blue-600 hover:bg-white'
                        }`}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </a>
                    </Link>
                  ))}
                </div>
              ))}
              
              {/* Admin Section for Mobile */}
              {adminItems.length > 0 && (
                <div className="space-y-1 border-t pt-3">
                  <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Administration
                  </div>
                  {adminItems.map((item) => (
                    <Link key={item.href} href={item.href}>
                      <a 
                        className={`flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                          isActive(item.href)
                            ? 'bg-blue-50 text-blue-600 border-l-4 border-blue-600'
                            : 'text-gray-700 hover:text-blue-600 hover:bg-white'
                        }`}
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <Settings className="h-4 w-4" />
                        <span>{item.label}</span>
                      </a>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}