import { ResponsiveLayout } from "@/components/ui/responsive-layout";
import { FeatureCard } from "@/components/ui/feature-card";
import { 
  Home, 
  Send, 
  CreditCard, 
  Globe, 
  Shield, 
  TrendingUp, 
  BarChart3, 
  Brain, 
  Banknote, 
  PiggyBank,
  Smartphone,
  FileText
} from "lucide-react";

export default function FeatureOverview() {
  const bankingFeatures = [
    {
      title: "Dashboard",
      description: "Complete overview of your financial accounts and recent activity",
      icon: <Home className="h-6 w-6 text-blue-600" />,
      href: "/dashboard"
    },
    {
      title: "Accounts",
      description: "Manage checking, savings, and business accounts with real-time balances",
      icon: <Banknote className="h-6 w-6 text-green-600" />,
      href: "/accounts"
    },
    {
      title: "Statements",
      description: "Download and view detailed account statements and transaction history",
      icon: <FileText className="h-6 w-6 text-purple-600" />,
      href: "/statements"
    }
  ];

  const paymentFeatures = [
    {
      title: "Quick Transfer",
      description: "Instant transfers between your accounts and to external recipients",
      icon: <Send className="h-6 w-6 text-blue-600" />,
      href: "/transfers"
    },
    {
      title: "Wire Transfers", 
      description: "Secure domestic and international wire transfers with competitive rates",
      icon: <Send className="h-6 w-6 text-red-600" />,
      href: "/wire-transfers"
    },
    {
      title: "International Transfers",
      description: "One-click international money transfers with real-time currency rates",
      icon: <Globe className="h-6 w-6 text-green-600" />,
      href: "/international-transfers",
      badge: "New"
    },
    {
      title: "Bill Payments",
      description: "Schedule and manage recurring bill payments with automatic reminders",
      icon: <CreditCard className="h-6 w-6 text-orange-600" />,
      href: "/bills"
    }
  ];

  const cardsAndCrypto = [
    {
      title: "Debit Cards",
      description: "Order, manage, and control your debit cards with advanced security features",
      icon: <CreditCard className="h-6 w-6 text-indigo-600" />,
      href: "/cards"
    },
    {
      title: "Cryptocurrency",
      description: "Buy, sell, and manage cryptocurrency with integrated wallet services",
      icon: <TrendingUp className="h-6 w-6 text-yellow-600" />,
      href: "/crypto"
    },
    {
      title: "Crypto Portfolio",
      description: "Interactive crypto portfolio tracking with real-time market insights",
      icon: <TrendingUp className="h-6 w-6 text-orange-600" />,
      href: "/crypto-portfolio",
      badge: "New"
    }
  ];

  const wealthFeatures = [
    {
      title: "Investment Portfolio",
      description: "Track investments with performance analytics and market insights",
      icon: <TrendingUp className="h-6 w-6 text-green-600" />,
      href: "/investment-portfolio",
      badge: "New"
    },
    {
      title: "Loan Management",
      description: "Apply for loans, track payments, and manage existing loan accounts",
      icon: <PiggyBank className="h-6 w-6 text-blue-600" />,
      href: "/loan-management",
      badge: "New"
    },
    {
      title: "Analytics Dashboard",
      description: "Advanced financial analytics with AI-powered insights and reporting",
      icon: <BarChart3 className="h-6 w-6 text-purple-600" />,
      href: "/analytics-dashboard",
      badge: "New"
    },
    {
      title: "AI Financial Coach",
      description: "Personalized financial coaching with interactive AI assistant",
      icon: <Brain className="h-6 w-6 text-pink-600" />,
      href: "/ai-financial-coach",
      badge: "New"
    }
  ];

  const securityFeatures = [
    {
      title: "Security Center",
      description: "Two-factor authentication, SMS verification, and security monitoring",
      icon: <Shield className="h-6 w-6 text-red-600" />,
      href: "/security-dashboard",
      badge: "New"
    }
  ];

  return (
    <ResponsiveLayout 
      title="Capital Bankers Features"
      description="Comprehensive digital banking platform with advanced financial management tools"
    >
      {/* Banking Core */}
      <section>
        <h2 className="subheading-responsive text-gray-900 mb-4 md:mb-6">
          Core Banking
        </h2>
        <div className="feature-grid mb-8 md:mb-12">
          {bankingFeatures.map((feature, index) => (
            <FeatureCard key={index} {...feature} />
          ))}
        </div>
      </section>

      {/* Payments */}
      <section>
        <h2 className="subheading-responsive text-gray-900 mb-4 md:mb-6">
          Payments & Transfers
        </h2>
        <div className="feature-grid mb-8 md:mb-12">
          {paymentFeatures.map((feature, index) => (
            <FeatureCard key={index} {...feature} />
          ))}
        </div>
      </section>

      {/* Cards & Crypto */}
      <section>
        <h2 className="subheading-responsive text-gray-900 mb-4 md:mb-6">
          Cards & Cryptocurrency
        </h2>
        <div className="feature-grid mb-8 md:mb-12">
          {cardsAndCrypto.map((feature, index) => (
            <FeatureCard key={index} {...feature} />
          ))}
        </div>
      </section>

      {/* Wealth & Insights */}
      <section>
        <h2 className="subheading-responsive text-gray-900 mb-4 md:mb-6">
          Wealth Management & Insights
        </h2>
        <div className="feature-grid mb-8 md:mb-12">
          {wealthFeatures.map((feature, index) => (
            <FeatureCard key={index} {...feature} />
          ))}
        </div>
      </section>

      {/* Security */}
      <section>
        <h2 className="subheading-responsive text-gray-900 mb-4 md:mb-6">
          Security & Protection
        </h2>
        <div className="feature-grid">
          {securityFeatures.map((feature, index) => (
            <FeatureCard key={index} {...feature} />
          ))}
        </div>
      </section>
    </ResponsiveLayout>
  );
}