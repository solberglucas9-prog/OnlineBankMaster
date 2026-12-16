import { Component, Suspense, lazy, type ReactNode } from "react";
import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
const Accounts = lazyPage(() => import("@/pages/accounts"));
const Transfers = lazyPage(() => import("@/pages/transfers"));
const Bills = lazyPage(() => import("@/pages/bills"));
const Statements = lazyPage(() => import("@/pages/statements"));
const WireTransfers = lazyPage(() => import("@/pages/wire-transfers"));
const Crypto = lazyPage(() => import("@/pages/crypto"));
const Cards = lazyPage(() => import("@/pages/cards"));
const Admin = lazyPage(() => import("@/pages/admin"));
const AdminApprovals = lazyPage(() => import("@/pages/admin-approvals"));
const LoanManagement = lazyPage(() => import("@/pages/loan-management"));
const InvestmentPortfolio = lazyPage(() => import("@/pages/investment-portfolio"));
const AnalyticsDashboard = lazyPage(() => import("@/pages/analytics-dashboard"));
const CryptoPortfolio = lazyPage(() => import("@/pages/crypto-portfolio"));
const AIFinancialCoach = lazyPage(() => import("@/pages/ai-financial-coach"));
const InternationalTransfers = lazyPage(() => import("@/pages/international-transfers"));
const FeatureOverview = lazyPage(() => import("@/pages/feature-overview"));
const KYCVerificationPage = lazyPage(() => import("@/pages/kyc-verification"));
const PersonalBanking = lazyPage(() => import("@/pages/products/personal"));
const BusinessBanking = lazyPage(() => import("@/pages/products/business"));
const CreditCards = lazyPage(() => import("@/pages/products/cards"));
const Investments = lazyPage(() => import("@/pages/products/investments"));
const About = lazyPage(() => import("@/pages/company/about"));
const Careers = lazyPage(() => import("@/pages/company/careers"));
const Press = lazyPage(() => import("@/pages/company/press"));
const Blog = lazyPage(() => import("@/pages/company/blog"));
const Contact = lazyPage(() => import("@/pages/support/contact"));
const Privacy = lazyPage(() => import("@/pages/support/privacy"));
const Security = lazyPage(() => import("@/pages/support/security"));
// Advanced Feature Pages
const SecurityPage = lazyPage(() => import("@/pages/security"));
const FinancialHealthPage = lazyPage(() => import("@/pages/financial-health"));
const LoansPage = lazyPage(() => import("@/pages/loans"));
const CreditCardsAdvanced = lazyPage(() => import("@/pages/credit-cards"));
const InvestmentsAdvanced = lazyPage(() => import("@/pages/investments"));
const GoalsPage = lazyPage(() => import("@/pages/goals"));
const GamifiedLearningPage = lazyPage(() => import("@/pages/gamified-learning"));
// New Advanced Features
const AdvancedAnalytics = lazyPage(() => import("@/pages/advanced-analytics"));
const AnimatedCreditScore = lazyPage(() => import("@/pages/animated-credit-score"));
const SocialSharing = lazyPage(() => import("@/pages/social-sharing"));
const EnhancedInvestmentPortfolio = lazyPage(() => import("@/pages/enhanced-investment-portfolio"));
const EnhancedLoanManagement = lazyPage(() => import("@/pages/enhanced-loan-management"));
// New Advanced Features
const AIFinancialAdvisor = lazyPage(() => import("@/pages/ai-financial-advisor"));
const SmartBudgeting = lazyPage(() => import("@/pages/smart-budgeting"));
const AdvancedFraudDetection = lazyPage(() => import("@/pages/advanced-fraud-detection"));
const RealTimeNotifications = lazyPage(() => import("@/pages/real-time-notifications"));
const ExpenseTracking = lazyPage(() => import("@/pages/expense-tracking"));
const SecurityDashboard = lazyPage(() => import("@/pages/security-dashboard"));

import { LiveChat } from "@/components/chat/live-chat";
import { Skeleton } from "@/components/ui/skeleton";

function lazyPage(loader: () => Promise<any>) {
  return lazy(() => loader().then((m: any) => ({ default: m.default ?? Object.values(m)[0] })));
}

function PageFallback() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="space-y-4 w-full max-w-md px-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    </div>
  );
}

class RouteErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error) {
    console.error("[RouteErrorBoundary]", error);
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-white rounded-xl shadow p-8 text-center space-y-4">
            <h1 className="text-xl font-bold text-gray-900">Something went wrong</h1>
            <p className="text-sm text-gray-600">
              This page hit an unexpected error. Your data is safe — try reloading.
            </p>
            <button
              className="px-4 py-2 rounded-md bg-blue-600 text-white text-sm font-medium"
              onClick={() => window.location.reload()}
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-32 w-96" />
          <Skeleton className="h-4 w-64" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-32 w-96" />
          <Skeleton className="h-4 w-64" />
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    const u: any = (user as any)?.user ?? user;
    const isAdmin = u?.role === "admin" || u?.role === "super_admin";
    return <Redirect to={isAdmin ? "/admin" : "/dashboard"} />;
  }

  return <>{children}</>;
}

function Router() {
  return (
    <Suspense fallback={<PageFallback />}><Switch>
      {/* Public routes */}
      <Route path="/">
        <PublicRoute>
          <Landing />
        </PublicRoute>
      </Route>
      
      <Route path="/login">
        <PublicRoute>
          <Login />
        </PublicRoute>
      </Route>
      
      <Route path="/register">
        <PublicRoute>
          <Register />
        </PublicRoute>
      </Route>

      {/* Protected routes */}
      <Route path="/dashboard">
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>

      <Route path="/accounts">
        <ProtectedRoute>
          <Accounts />
        </ProtectedRoute>
      </Route>

      <Route path="/transfers">
        <ProtectedRoute>
          <Transfers />
        </ProtectedRoute>
      </Route>

      <Route path="/bills">
        <ProtectedRoute>
          <Bills />
        </ProtectedRoute>
      </Route>

      <Route path="/statements">
        <ProtectedRoute>
          <Statements />
        </ProtectedRoute>
      </Route>

      <Route path="/wire-transfers">
        <ProtectedRoute>
          <WireTransfers />
        </ProtectedRoute>
      </Route>

      <Route path="/crypto">
        <ProtectedRoute>
          <Crypto />
        </ProtectedRoute>
      </Route>

      <Route path="/cards">
        <ProtectedRoute>
          <Cards />
        </ProtectedRoute>
      </Route>

      <Route path="/admin">
        <ProtectedRoute>
          <Admin />
        </ProtectedRoute>
      </Route>

      <Route path="/admin/approvals">
        <ProtectedRoute>
          <AdminApprovals />
        </ProtectedRoute>
      </Route>

      <Route path="/security-dashboard">
        <ProtectedRoute>
          <SecurityDashboard />
        </ProtectedRoute>
      </Route>

      <Route path="/loan-management">
        <ProtectedRoute>
          <LoanManagement />
        </ProtectedRoute>
      </Route>

      <Route path="/investment-portfolio">
        <ProtectedRoute>
          <InvestmentPortfolio />
        </ProtectedRoute>
      </Route>

      <Route path="/analytics-dashboard">
        <ProtectedRoute>
          <AnalyticsDashboard />
        </ProtectedRoute>
      </Route>

      <Route path="/crypto-portfolio">
        <ProtectedRoute>
          <CryptoPortfolio />
        </ProtectedRoute>
      </Route>

      <Route path="/ai-financial-coach">
        <ProtectedRoute>
          <AIFinancialCoach />
        </ProtectedRoute>
      </Route>

      <Route path="/international-transfers">
        <ProtectedRoute>
          <InternationalTransfers />
        </ProtectedRoute>
      </Route>

      <Route path="/features">
        <ProtectedRoute>
          <FeatureOverview />
        </ProtectedRoute>
      </Route>

      <Route path="/kyc-verification">
        <ProtectedRoute>
          <KYCVerificationPage />
        </ProtectedRoute>
      </Route>

      {/* Advanced Feature Routes */}
      <Route path="/security-center">
        <ProtectedRoute>
          <SecurityPage />
        </ProtectedRoute>
      </Route>
      
      <Route path="/financial-health">
        <ProtectedRoute>
          <FinancialHealthPage />
        </ProtectedRoute>
      </Route>
      
      <Route path="/loans">
        <ProtectedRoute>
          <LoansPage />
        </ProtectedRoute>
      </Route>
      
      <Route path="/credit-cards-advanced">
        <ProtectedRoute>
          <CreditCardsAdvanced />
        </ProtectedRoute>
      </Route>
      
      <Route path="/investments-advanced">
        <ProtectedRoute>
          <InvestmentsAdvanced />
        </ProtectedRoute>
      </Route>
      
      <Route path="/goals">
        <ProtectedRoute>
          <GoalsPage />
        </ProtectedRoute>
      </Route>
      
      <Route path="/learning">
        <ProtectedRoute>
          <GamifiedLearningPage />
        </ProtectedRoute>
      </Route>

      {/* New Advanced Features */}
      <Route path="/advanced-analytics">
        <ProtectedRoute>
          <AdvancedAnalytics />
        </ProtectedRoute>
      </Route>
      
      <Route path="/animated-credit-score">
        <ProtectedRoute>
          <AnimatedCreditScore />
        </ProtectedRoute>
      </Route>
      
      <Route path="/social-sharing">
        <ProtectedRoute>
          <SocialSharing />
        </ProtectedRoute>
      </Route>
      
      <Route path="/enhanced-investment-portfolio">
        <ProtectedRoute>
          <EnhancedInvestmentPortfolio />
        </ProtectedRoute>
      </Route>
      
      <Route path="/enhanced-loan-management">
        <ProtectedRoute>
          <EnhancedLoanManagement />
        </ProtectedRoute>
      </Route>

      {/* Additional Advanced Features */}
      <Route path="/ai-financial-advisor-advanced">
        <ProtectedRoute>
          <AIFinancialAdvisor />
        </ProtectedRoute>
      </Route>
      
      <Route path="/smart-budgeting">
        <ProtectedRoute>
          <SmartBudgeting />
        </ProtectedRoute>
      </Route>
      
      <Route path="/advanced-fraud-detection">
        <ProtectedRoute>
          <AdvancedFraudDetection />
        </ProtectedRoute>
      </Route>
      
      <Route path="/real-time-notifications">
        <ProtectedRoute>
          <RealTimeNotifications />
        </ProtectedRoute>
      </Route>
      
      <Route path="/expense-tracking">
        <ProtectedRoute>
          <ExpenseTracking />
        </ProtectedRoute>
      </Route>
      
      <Route path="/security-dashboard">
        <ProtectedRoute>
          <SecurityDashboard />
        </ProtectedRoute>
      </Route>

      <Route path="/profile">
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>

      {/* Public footer pages */}
      <Route path="/products/personal" component={PersonalBanking} />
      <Route path="/products/business" component={BusinessBanking} />
      <Route path="/products/cards" component={CreditCards} />
      <Route path="/products/investments" component={Investments} />
      <Route path="/company/about" component={About} />
      <Route path="/company/careers" component={Careers} />
      <Route path="/company/press" component={Press} />
      <Route path="/company/blog" component={Blog} />
      <Route path="/support/contact" component={Contact} />
      <Route path="/support/privacy" component={Privacy} />
      <Route path="/support/security" component={Security} />

      {/* 404 fallback */}
      <Route component={NotFound} />
    </Switch></Suspense>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <RouteErrorBoundary><Router /></RouteErrorBoundary>
        <LiveChat />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
