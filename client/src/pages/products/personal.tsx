import { Navigation } from "@/components/layout/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { CreditCard, PiggyBank, TrendingUp, Shield, Smartphone, DollarSign, Users, CheckCircle } from "lucide-react";

export default function PersonalBanking() {
  const accountTypes = [
    {
      icon: <PiggyBank className="h-8 w-8" />,
      title: "Checking Accounts",
      description: "Everyday banking with no monthly fees",
      features: ["Free online banking", "Mobile check deposit", "24/7 ATM access", "Overdraft protection"],
      startingBalance: "$0",
      monthlyFee: "$0"
    },
    {
      icon: <TrendingUp className="h-8 w-8" />,
      title: "Savings Accounts",
      description: "Grow your money with competitive rates",
      features: ["High-yield interest", "No minimum balance", "Automatic transfers", "Goal tracking"],
      startingBalance: "$1",
      monthlyFee: "$0"
    },
    {
      icon: <CreditCard className="h-8 w-8" />,
      title: "Credit Cards",
      description: "Flexible credit solutions for your lifestyle",
      features: ["Cash back rewards", "No annual fee", "Fraud protection", "Credit score monitoring"],
      startingBalance: "N/A",
      monthlyFee: "$0"
    }
  ];

  const benefits = [
    {
      icon: <Shield className="h-6 w-6 text-blue-600" />,
      title: "Security First",
      description: "Bank-level encryption and fraud monitoring"
    },
    {
      icon: <Smartphone className="h-6 w-6 text-green-600" />,
      title: "Mobile Banking",
      description: "Full-featured mobile app for iOS and Android"
    },
    {
      icon: <DollarSign className="h-6 w-6 text-purple-600" />,
      title: "No Hidden Fees",
      description: "Transparent pricing with no surprise charges"
    },
    {
      icon: <Users className="h-6 w-6 text-orange-600" />,
      title: "24/7 Support",
      description: "Expert customer service whenever you need it"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">Personal Banking</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Experience modern banking designed for your life. From everyday checking to long-term savings, 
            we have the accounts and services to help you achieve your financial goals.
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/register">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                Open Account Today
              </Button>
            </Link>
            <Link href="/support/contact">
              <Button size="lg" variant="outline">
                Speak with Expert
              </Button>
            </Link>
          </div>
        </div>

        {/* Account Types */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Choose Your Account</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {accountTypes.map((account, index) => (
              <Card key={index} className="hover:shadow-xl transition-all duration-300 border-0 shadow-lg">
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white">
                    {account.icon}
                  </div>
                  <CardTitle className="text-xl">{account.title}</CardTitle>
                  <p className="text-gray-600">{account.description}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="font-semibold text-gray-900">Starting Balance</p>
                        <p className="text-green-600">{account.startingBalance}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">Monthly Fee</p>
                        <p className="text-green-600">{account.monthlyFee}</p>
                      </div>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 mb-2">Features:</p>
                      <ul className="space-y-1">
                        {account.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center text-sm text-gray-600">
                            <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Link href="/register">
                      <Button className="w-full mt-4">
                        Apply Now
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Benefits Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Why Choose Capital Bankers</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="pt-8">
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                    {benefit.icon}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{benefit.title}</h3>
                  <p className="text-gray-600 text-sm">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <Card className="p-8">
            <CardHeader>
              <CardTitle className="text-2xl">Digital Banking</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Mobile check deposit
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Real-time notifications
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Instant transfers
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Bill pay and scheduling
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Budgeting tools
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="p-8">
            <CardHeader>
              <CardTitle className="text-2xl">ATM Network</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  55,000+ fee-free ATMs nationwide
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Partner network access
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  International ATM access
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  ATM fee reimbursement
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  24/7 availability
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of satisfied customers who trust Capital Bankers with their financial future.
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/register">
              <Button size="lg" variant="secondary">
                Open Account Now
              </Button>
            </Link>
            <Link href="/support/contact">
              <Button size="lg" variant="outline" className="text-white border-white hover:bg-white hover:text-blue-600">
                Contact Us
              </Button>
            </Link>
          </div>
          <p className="text-sm mt-6 opacity-75">
            In partnership with Capital One • Bank of America • Chase
          </p>
        </div>
      </div>
    </div>
  );
}