import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  University, 
  User, 
  ChevronDown, 
  LogOut,
  Menu,
  X
} from "lucide-react";
import { formatDateTime } from "@/lib/auth";

export function Navigation() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigationItems = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/accounts", label: "Accounts" },
    { href: "/transfers", label: "Transfer" },
    { href: "/wire-transfers", label: "Wire Transfers" },
    { href: "/international-transfers", label: "International" },
    { href: "/cards", label: "Debit Cards" },
    { href: "/crypto", label: "Cryptocurrency" },
    { href: "/crypto-portfolio", label: "Crypto Portfolio" },
    { href: "/bills", label: "Pay Bills" },
    { href: "/statements", label: "Statements" },
    { href: "/security-dashboard", label: "Security" },
    { href: "/loan-management", label: "Loans" },
    { href: "/investment-portfolio", label: "Investments" },
    { href: "/analytics-dashboard", label: "Analytics" },
    { href: "/ai-financial-coach", label: "AI Coach" },
  ];

  // Add admin link if user has admin role
  const adminItems = user?.role === 'admin' || user?.role === 'super_admin' ? [
    { href: "/admin", label: "Admin Panel" },
  ] : [];

  const isActive = (path: string) => location === path;

  if (!user) return null;

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center">
              <University className="text-bank-primary text-2xl mr-3" />
              <span className="text-xl font-bold bank-secondary">Capital Bankers</span>
            </div>
            <div className="hidden md:block ml-10">
              <div className="flex items-baseline space-x-4">
                {navigationItems.map((item) => (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant="ghost"
                      className={`px-3 py-2 text-sm font-medium ${
                        isActive(item.href)
                          ? "text-bank-primary border-b-2 border-bank-primary rounded-none"
                          : "text-gray-500 hover:text-bank-primary"
                      }`}
                    >
                      {item.label}
                    </Button>
                  </Link>
                ))}
                {adminItems.map((item) => (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant="ghost"
                      className={`px-3 py-2 text-sm font-medium ${
                        isActive(item.href)
                          ? "text-blue-600 border-b-2 border-blue-600 rounded-none"
                          : "text-blue-500 hover:text-blue-600"
                      }`}
                    >
                      {item.label}
                    </Button>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="hidden md:block text-sm text-gray-500">
              Last login: {user.lastLogin ? formatDateTime(user.lastLogin) : "First time"}
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center text-sm text-gray-500 hover:text-bank-primary">
                  <User className="text-lg mr-2" />
                  <span>{user.firstName} {user.lastName}</span>
                  <ChevronDown className="ml-1 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href="/profile">Profile Settings</Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => logout()}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </div>
      
      {/* Enhanced Mobile menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t border-gray-200 shadow-lg">
            {navigationItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <Button
                  variant="ghost"
                  className={`w-full justify-start px-4 py-3 text-base font-medium rounded-lg ${
                    isActive(item.href)
                      ? "text-bank-primary bg-blue-50 border-l-4 border-bank-primary"
                      : "text-gray-600 hover:text-bank-primary hover:bg-gray-50"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.label}
                </Button>
              </Link>
            ))}
            {adminItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <Button
                  variant="ghost"
                  className={`w-full justify-start px-4 py-3 text-base font-medium rounded-lg ${
                    isActive(item.href)
                      ? "text-blue-600 bg-blue-50 border-l-4 border-blue-600"
                      : "text-blue-500 hover:text-blue-600 hover:bg-blue-50"
                  }`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.label}
                </Button>
              </Link>
            ))}
            <div className="border-t border-gray-200 pt-4 mt-4">
              <div className="px-4 py-2 text-sm text-gray-500">
                Last login: {user.lastLogin ? formatDateTime(user.lastLogin) : "First time"}
              </div>
              <div className="px-4 py-2">
                <Button
                  variant="outline"
                  className="w-full text-red-600 border-red-200 hover:bg-red-50"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    logout();
                  }}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
