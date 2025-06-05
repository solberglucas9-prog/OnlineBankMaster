import { Navigation } from "@/components/layout/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Users, Target, Award, Globe, Heart, TrendingUp } from "lucide-react";

export default function About() {
  const stats = [
    { label: "Customers Served", value: "250,000+", icon: <Users className="h-6 w-6" /> },
    { label: "Years of Experience", value: "15+", icon: <Award className="h-6 w-6" /> },
    { label: "Branch Locations", value: "2,000+", icon: <Globe className="h-6 w-6" /> },
    { label: "Assets Under Management", value: "$50B+", icon: <TrendingUp className="h-6 w-6" /> }
  ];

  const values = [
    {
      icon: <Heart className="h-8 w-8" />,
      title: "Customer First",
      description: "Every decision we make puts our customers at the center, ensuring their financial success drives ours."
    },
    {
      icon: <Target className="h-8 w-8" />,
      title: "Innovation",
      description: "We constantly evolve our technology and services to meet the changing needs of modern banking."
    },
    {
      icon: <Award className="h-8 w-8" />,
      title: "Excellence",
      description: "We strive for the highest standards in everything we do, from customer service to financial products."
    },
    {
      icon: <Globe className="h-8 w-8" />,
      title: "Community",
      description: "We're committed to strengthening the communities we serve through responsible banking practices."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">About Capital Bankers</h1>
          <p className="text-xl text-gray-600 max-w-4xl mx-auto">
            Founded on the principle that banking should be simple, secure, and accessible to everyone, 
            Capital Bankers has grown to become a trusted financial partner for hundreds of thousands of customers nationwide.
          </p>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-16">
          {stats.map((stat, index) => (
            <Card key={index} className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="pt-8">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4 text-blue-600">
                  {stat.icon}
                </div>
                <h3 className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</h3>
                <p className="text-gray-600">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Story Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <Card className="p-8">
            <CardHeader>
              <CardTitle className="text-3xl">Our Story</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-600">
                Capital Bankers was founded in 2009 with a simple mission: to make banking work better for everyone. 
                Starting as a digital-first institution, we recognized early that customers wanted convenience without 
                sacrificing the personal touch of traditional banking.
              </p>
              <p className="text-gray-600">
                Through strategic partnerships with established financial institutions like Capital One, Bank of America, 
                and Chase, we've been able to offer the stability and reach of major banks while maintaining our 
                commitment to innovation and customer service.
              </p>
              <p className="text-gray-600">
                Today, we serve over 250,000 customers across the United States, providing everything from basic 
                checking accounts to sophisticated investment services and business banking solutions.
              </p>
            </CardContent>
          </Card>

          <Card className="p-8">
            <CardHeader>
              <CardTitle className="text-3xl">Our Mission</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-600">
                To democratize access to financial services by combining cutting-edge technology with personalized 
                customer care, helping individuals and businesses achieve their financial goals.
              </p>
              <div className="bg-blue-50 p-6 rounded-lg mt-6">
                <h4 className="font-semibold text-blue-900 mb-2">Our Vision</h4>
                <p className="text-blue-800">
                  To be the most trusted and innovative financial partner, empowering our customers to build 
                  a secure financial future through transparent, accessible, and intelligent banking solutions.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Values Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Our Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="pt-8">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white">
                    {value.icon}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-3">{value.title}</h3>
                  <p className="text-gray-600 text-sm">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Leadership Section */}
        <Card className="mb-16">
          <CardHeader>
            <CardTitle className="text-3xl text-center">Leadership Team</CardTitle>
            <p className="text-center text-gray-600">
              Our experienced leadership team brings decades of financial services expertise
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto mb-4"></div>
                <h4 className="font-semibold text-gray-900">Sarah Johnson</h4>
                <p className="text-gray-600">Chief Executive Officer</p>
                <p className="text-sm text-gray-500 mt-2">Former VP at Capital One, 20+ years in banking</p>
              </div>
              <div className="text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-green-500 to-blue-600 rounded-full mx-auto mb-4"></div>
                <h4 className="font-semibold text-gray-900">Michael Chen</h4>
                <p className="text-gray-600">Chief Technology Officer</p>
                <p className="text-sm text-gray-500 mt-2">Former Lead Engineer at Chase, fintech innovator</p>
              </div>
              <div className="text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full mx-auto mb-4"></div>
                <h4 className="font-semibold text-gray-900">Lisa Rodriguez</h4>
                <p className="text-gray-600">Chief Financial Officer</p>
                <p className="text-sm text-gray-500 mt-2">Former Director at Bank of America, CPA</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Join the Capital Bankers Family</h2>
          <p className="text-xl mb-8 opacity-90">
            Experience the difference that customer-focused banking can make in your financial journey.
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/register">
              <Button size="lg" variant="secondary">
                Open Account Today
              </Button>
            </Link>
            <Link href="/support/contact">
              <Button size="lg" variant="outline" className="text-white border-white hover:bg-white hover:text-blue-600">
                Contact Us
              </Button>
            </Link>
          </div>
          <p className="text-sm mt-6 opacity-75">
            Trusted partnerships with Capital One • Bank of America • Chase
          </p>
        </div>
      </div>
    </div>
  );
}