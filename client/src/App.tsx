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
import Accounts from "@/pages/accounts";
import Transfers from "@/pages/transfers";
import Bills from "@/pages/bills";
import Statements from "@/pages/statements";
import WireTransfers from "@/pages/wire-transfers";
import Crypto from "@/pages/crypto";
import Cards from "@/pages/cards";
import Admin from "@/pages/admin";
import AdminApprovals from "@/pages/admin-approvals";
import LoanManagement from "@/pages/loan-management";
import InvestmentPortfolio from "@/pages/investment-portfolio";
import AnalyticsDashboard from "@/pages/analytics-dashboard";
import CryptoPortfolio from "@/pages/crypto-portfolio";
import AIFinancialCoach from "@/pages/ai-financial-coach";
import InternationalTransfers from "@/pages/international-transfers";
import FeatureOverview from "@/pages/feature-overview";
import KYCVerificationPage from "@/pages/kyc-verification";
import PersonalBanking from "@/pages/products/personal";
import BusinessBanking from "@/pages/products/business";
import CreditCards from "@/pages/products/cards";
import Investments from "@/pages/products/investments";
import About from "@/pages/company/about";
import Careers from "@/pages/company/careers";
import Press from "@/pages/company/press";
import Blog from "@/pages/company/blog";
import Contact from "@/pages/support/contact";
import Privacy from "@/pages/support/privacy";
import Security from "@/pages/support/security";
// Advanced Feature Pages
import SecurityPage from "@/pages/security";
import FinancialHealthPage from "@/pages/financial-health";
import LoansPage from "@/pages/loans";
import CreditCardsAdvanced from "@/pages/credit-cards";
import InvestmentsAdvanced from "@/pages/investments";
import GoalsPage from "@/pages/goals";
import GamifiedLearningPage from "@/pages/gamified-learning";
// New Advanced Features
import AdvancedAnalytics from "@/pages/advanced-analytics";
import AnimatedCreditScore from "@/pages/animated-credit-score";
import SocialSharing from "@/pages/social-sharing";
import EnhancedInvestmentPortfolio from "@/pages/enhanced-investment-portfolio";
import EnhancedLoanManagement from "@/pages/enhanced-loan-management";
// New Advanced Features
import AIFinancialAdvisor from "@/pages/ai-financial-advisor";
import SmartBudgeting from "@/pages/smart-budgeting";
import AdvancedFraudDetection from "@/pages/advanced-fraud-detection";
import RealTimeNotifications from "@/pages/real-time-notifications";
import ExpenseTracking from "@/pages/expense-tracking";
import SecurityDashboard from "@/pages/security-dashboard";
import { ProfileModal } from "@/components/modals/profile-modal";
import { LiveChat } from "@/components/chat/live-chat";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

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

  if (isAuthenticated) {
    return <Redirect to="/dashboard" />;
  }

  return <>{children}</>;
}

function Router() {
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  return (
    <Switch>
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
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
        <LiveChat />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
