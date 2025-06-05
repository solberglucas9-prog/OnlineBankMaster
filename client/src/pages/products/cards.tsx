import { Navigation } from "@/components/layout/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { CreditCard, Star, Shield, Gift, CheckCircle } from "lucide-react";

export default function CreditCards() {
  const creditCards = [
    {
      title: "Capital Rewards Card",
      description: "Earn cash back on every purchase",
      features: ["2% cash back on all purchases", "No annual fee", "0% intro APR for 15 months", "Free credit score monitoring"],
      rewards: "2% Cash Back",
      apr: "14.99% - 24.99%",
      annualFee: "$0"
    },
    {
      title: "Capital Travel Card",
      description: "Premium travel rewards and benefits",
      features: ["3x points on travel and dining", "Airport lounge access", "Travel insurance included", "Global acceptance"],
      rewards: "3x Travel Points",
      apr: "16.99% - 26.99%",
      annualFee: "$95"
    },
    {
      title: "Capital Business Card",
      description: "Business credit with expense management",
      features: ["1.5% cash back on business purchases", "Employee card management", "Expense tracking tools", "Business credit building"],
      rewards: "1.5% Cash Back",
      apr: "15.99% - 25.99%",
      annualFee: "$0"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">Credit Cards</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Choose from our selection of credit cards designed to fit your lifestyle. 
            Earn rewards, build credit, and enjoy comprehensive fraud protection.
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/register">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600">
                Apply for Card
              </Button>
            </Link>
            <Link href="/support/contact">
              <Button size="lg" variant="outline">
                Compare Cards
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {creditCards.map((card, index) => (
            <Card key={index} className="hover:shadow-xl transition-all duration-300 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full -translate-y-16 translate-x-16 opacity-10"></div>
              <CardHeader className="relative">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white">
                  <CreditCard className="h-8 w-8" />
                </div>
                <CardTitle className="text-xl text-center">{card.title}</CardTitle>
                <p className="text-gray-600 text-center">{card.description}</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 text-sm">
                    <div className="bg-green-50 p-3 rounded-lg text-center">
                      <p className="font-semibold text-green-800">Rewards</p>
                      <p className="text-green-600 font-bold">{card.rewards}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="text-center">
                        <p className="font-semibold text-gray-900">APR</p>
                        <p className="text-gray-600">{card.apr}</p>
                      </div>
                      <div className="text-center">
                        <p className="font-semibold text-gray-900">Annual Fee</p>
                        <p className="text-gray-600">{card.annualFee}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <p className="font-semibold text-gray-900 mb-3">Key Benefits:</p>
                    <ul className="space-y-2">
                      {card.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center text-sm">
                          <CheckCircle className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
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
                <Shield className="h-6 w-6 mr-2" />
                Security & Protection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Zero liability fraud protection
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Real-time fraud monitoring
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Chip and PIN technology
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Instant card lock/unlock
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Purchase protection coverage
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="p-8">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center">
                <Gift className="h-6 w-6 mr-2" />
                Rewards & Benefits
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  No expiration on rewards points
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Multiple redemption options
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Welcome bonus offers
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Category bonus rotations
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                  Partner merchant discounts
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-3xl p-12 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Find Your Perfect Card</h2>
          <p className="text-xl mb-8 opacity-90">
            Compare features, rewards, and benefits to choose the credit card that fits your lifestyle.
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/register">
              <Button size="lg" variant="secondary">
                Apply Today
              </Button>
            </Link>
            <Link href="/support/contact">
              <Button size="lg" variant="outline" className="text-white border-white hover:bg-white hover:text-purple-600">
                Get Expert Advice
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}