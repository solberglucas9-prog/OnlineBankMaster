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
import { ProfileModal } from "@/components/modals/profile-modal";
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

      <Route path="/profile">
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </Route>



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
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
