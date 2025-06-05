import { Navigation } from "@/components/layout/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Building2, CreditCard, TrendingUp, Users, Zap, Shield, Globe, CheckCircle } from "lucide-react";

export default function BusinessBanking() {
  const businessSolutions = [
    {
      icon: <Building2 className="h-8 w-8" />,
      title: "Business Checking",
      description: "Professional accounts for growing businesses",
      features: ["Unlimited transactions", "Cash management", "Online banking", "Mobile deposits"],
      monthlyFee: "$15"
    },
    {
      icon: <TrendingUp className="h-8 w-8" />,
      title: "Business Savings",
      description: "High-yield savings for your business funds",
      features: ["Competitive rates", "No minimum balance", "Automatic sweeps", "FDIC insured"],
      monthlyFee: "$0"
    },
    {
      icon: <CreditCard className="h-8 w-8" />,
      title: "Business Credit Cards",
      description: "Flexible credit solutions for business expenses",
      features: ["Rewards program", "Expense tracking", "Employee cards", "Credit building"],
      monthlyFee: "$0"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">Business Banking</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Powerful banking solutions designed to help your business grow. From startups to enterprises, 
            we provide the financial tools and expertise you need to succeed.
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/register">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600">
                Open Business Account
              </Button>
            </Link>
            <Link href="/support/contact">
              <Button size="lg" variant="outline">
                Speak with Business Expert
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {businessSolutions.map((solution, index) => (
            <Card key={index} className="hover:shadow-xl transition-all duration-300">
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white">
                  {solution.icon}
                </div>
                <CardTitle>{solution.title}</CardTitle>
                <p className="text-gray-600">{solution.description}</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="font-semibold text-gray-900">Monthly Fee</p>
                    <p className="text-2xl font-bold text-green-600">{solution.monthlyFee}</p>
                  </div>
                  <ul className="space-y-2">
                    {solution.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link href="/register">
                    <Button className="w-full">Apply Now</Button>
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
                <Users className="h-6 w-6 mr-2" />
                Cash Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  ACH processing and wire transfers
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Remote deposit capture
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Automated clearing house
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Positive pay protection
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="p-8">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center">
                <Globe className="h-6 w-6 mr-2" />
                International Services
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Foreign exchange services
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  International wire transfers
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Trade finance solutions
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Multi-currency accounts
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Grow Your Business?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of businesses that trust Capital Bankers for their financial needs.
          </p>
          <Link href="/register">
            <Button size="lg" variant="secondary">
              Start Banking Today
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}