import { Navigation } from "@/components/layout/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { TrendingUp, PieChart, Target, Shield, DollarSign, BarChart3, CheckCircle } from "lucide-react";

export default function Investments() {
  const investmentOptions = [
    {
      icon: <TrendingUp className="h-8 w-8" />,
      title: "Retirement Planning",
      description: "Secure your financial future",
      features: ["401(k) rollover", "IRA accounts", "Roth IRA options", "Tax-advantaged growth"],
      minInvestment: "$1,000"
    },
    {
      icon: <PieChart className="h-8 w-8" />,
      title: "Mutual Funds",
      description: "Diversified investment portfolios",
      features: ["Professional management", "Low fees", "Automatic investing", "Risk diversification"],
      minInvestment: "$500"
    },
    {
      icon: <Target className="h-8 w-8" />,
      title: "Goal-Based Investing",
      description: "Invest with purpose",
      features: ["Education funding", "Home purchase", "Emergency fund", "Custom goals"],
      minInvestment: "$100"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">Investment Solutions</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Build wealth and achieve your financial goals with our comprehensive investment platform. 
            Professional guidance and diversified portfolios tailored to your risk tolerance.
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/register">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600">
                Start Investing
              </Button>
            </Link>
            <Link href="/support/contact">
              <Button size="lg" variant="outline">
                Speak with Advisor
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {investmentOptions.map((option, index) => (
            <Card key={index} className="hover:shadow-xl transition-all duration-300">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white">
                  {option.icon}
                </div>
                <CardTitle>{option.title}</CardTitle>
                <p className="text-gray-600">{option.description}</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="font-semibold text-gray-900">Minimum Investment</p>
                    <p className="text-2xl font-bold text-green-600">{option.minInvestment}</p>
                  </div>
                  <ul className="space-y-2">
                    {option.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link href="/register">
                    <Button className="w-full">Get Started</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <Card className="p-8">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center">
                <Shield className="h-6 w-6 mr-2" />
                Investment Protection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  SIPC protection up to $500,000
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Regulated by SEC and FINRA
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Bank-level security and encryption
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Independent custody of assets
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="p-8">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center">
                <BarChart3 className="h-6 w-6 mr-2" />
                Portfolio Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Automated rebalancing
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Tax-loss harvesting
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Professional oversight
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Performance tracking
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-3xl p-12 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Start Building Wealth Today</h2>
          <p className="text-xl mb-8 opacity-90">
            Professional investment management with transparent fees and personalized strategies.
          </p>
          <Link href="/register">
            <Button size="lg" variant="secondary">
              Open Investment Account
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}