import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DemoVideoModal } from "@/components/modals/demo-video-modal";
import {
  Shield,
  CreditCard,
  Smartphone,
  TrendingUp,
  Users,
  Globe,
  Star,
  ArrowRight,
  CheckCircle,
  Zap,
  Lock,
  HeadphonesIcon,
  Award,
  BarChart3,
  Wallet,
  Eye,
  Clock,
} from "lucide-react";

export default function Landing() {
  const [activeFeature, setActiveFeature] = useState(0);
  const [isDemoOpen, setIsDemoOpen] = useState(false);

  const features = [
    {
      icon: Shield,
      title: "Bank-Grade Security",
      description: "Military-grade encryption and multi-factor authentication protect your funds 24/7.",
      gradient: "from-blue-500 to-cyan-500",
    },
    {
      icon: Smartphone,
      title: "Mobile-First Design",
      description: "Seamless banking experience across all devices with our award-winning mobile app.",
      gradient: "from-purple-500 to-pink-500",
    },
    {
      icon: TrendingUp,
      title: "Smart Investment Tools",
      description: "AI-powered insights and automated portfolio management to grow your wealth.",
      gradient: "from-green-500 to-emerald-500",
    },
    {
      icon: Globe,
      title: "Global Transfers",
      description: "Send money worldwide with competitive rates and instant processing.",
      gradient: "from-orange-500 to-red-500",
    },
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Small Business Owner",
      location: "New York, NY",
      rating: 5,
      text: "Capital Bankers has transformed how I manage my business finances. The mobile app is incredibly intuitive, and their customer support is outstanding. I've saved hours each week on banking tasks.",
      date: "December 2024",
      verified: true,
    },
    {
      name: "Michael Chen",
      role: "Software Engineer",
      location: "San Francisco, CA",
      rating: 5,
      text: "As a tech professional, I appreciate the advanced security features and clean interface. The API integration for my personal finance tracking is seamless. Best banking experience I've had.",
      date: "December 2024",
      verified: true,
    },
    {
      name: "Emily Rodriguez",
      role: "Marketing Director",
      location: "Austin, TX",
      rating: 5,
      text: "The international transfer feature saved me thousands in fees when moving money for our global campaigns. Fast, reliable, and transparent pricing. Highly recommend!",
      date: "November 2024",
      verified: true,
    },
    {
      name: "David Thompson",
      role: "Freelance Designer",
      location: "Los Angeles, CA",
      rating: 5,
      text: "Managing multiple client payments used to be a nightmare. Capital Bankers' business tools and instant notifications have streamlined everything. Game changer for freelancers.",
      date: "November 2024",
      verified: true,
    },
    {
      name: "Lisa Wang",
      role: "Investment Advisor",
      location: "Seattle, WA",
      rating: 5,
      text: "The investment insights and portfolio analytics are professional-grade. My clients love the detailed reporting, and I appreciate the real-time market data integration.",
      date: "October 2024",
      verified: true,
    },
    {
      name: "James Miller",
      role: "Retail Manager",
      location: "Chicago, IL",
      rating: 5,
      text: "Switched from my old bank after 15 years, and it was the best financial decision I've made. Lower fees, better rates, and actually helpful customer service.",
      date: "October 2024",
      verified: true,
    },
  ];

  const stats = [
    { value: "2M+", label: "Active Users", icon: Users },
    { value: "99.9%", label: "Uptime", icon: Clock },
    { value: "$50B+", label: "Secured Assets", icon: Shield },
    { value: "4.9/5", label: "App Rating", icon: Star },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-lg border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              {/* Ultra-Professional Corporate Logo */}
              <div className="relative">
                <svg
                  width="44"
                  height="44"
                  viewBox="0 0 44 44"
                  className="transition-all duration-300 hover:drop-shadow-xl"
                >
                  <defs>
                    <linearGradient id="landingBgGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#1e40af" />
                      <stop offset="50%" stopColor="#3730a3" />
                      <stop offset="100%" stopColor="#581c87" />
                    </linearGradient>
                    <linearGradient id="landingAccentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="#d97706" />
                    </linearGradient>
                    <linearGradient id="landingSymbolGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="100%" stopColor="#f1f5f9" />
                    </linearGradient>
                  </defs>
                  
                  {/* Main Circle Background */}
                  <circle
                    cx="22"
                    cy="22"
                    r="21"
                    fill="url(#landingBgGradient)"
                    stroke="#1e293b"
                    strokeWidth="0.5"
                  />
                  
                  {/* Inner Circle */}
                  <circle
                    cx="22"
                    cy="22"
                    r="16"
                    fill="none"
                    stroke="url(#landingSymbolGradient)"
                    strokeWidth="0.6"
                    opacity="0.3"
                  />
                  
                  {/* Central Diamond Symbol */}
                  <g transform="translate(22,22)">
                    {/* Main Diamond */}
                    <path
                      d="M-7,-5 L0,-10 L7,-5 L5,0 L7,5 L0,10 L-7,5 L-5,0 Z"
                      fill="url(#landingSymbolGradient)"
                    />
                    
                    {/* Inner Lines */}
                    <path
                      d="M-3.5,-2.5 L0,-5 L3.5,-2.5 L2.5,0 L3.5,2.5 L0,5 L-3.5,2.5 L-2.5,0 Z"
                      fill="none"
                      stroke="url(#landingBgGradient)"
                      strokeWidth="0.6"
                    />
                    
                    {/* Center Accent */}
                    <circle
                      cx="0"
                      cy="0"
                      r="1.5"
                      fill="url(#landingAccentGradient)"
                    />
                  </g>
                  
                  {/* Outer Decorative Elements */}
                  <circle cx="10" cy="7" r="0.8" fill="url(#landingAccentGradient)" opacity="0.8" />
                  <circle cx="34" cy="37" r="0.8" fill="url(#landingAccentGradient)" opacity="0.8" />
                  <circle cx="7" cy="34" r="0.6" fill="url(#landingSymbolGradient)" opacity="0.6" />
                  <circle cx="37" cy="10" r="0.6" fill="url(#landingSymbolGradient)" opacity="0.6" />
                </svg>
              </div>
              <div className="flex flex-col">
                <div className="flex items-baseline space-x-1">
                  <span className="text-2xl font-black bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent tracking-tight">
                    CAPITAL
                  </span>
                  <span className="text-2xl font-black bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 bg-clip-text text-transparent tracking-tight">
                    BANKERS
                  </span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <div className="w-3 h-0.5 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"></div>
                  <span className="text-xs font-bold text-slate-600 tracking-[0.15em]">
                    PRIVATE WEALTH
                  </span>
                  <div className="w-3 h-0.5 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full"></div>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden lg:block text-xs text-gray-500 mr-4">
                Partner Network: Capital One • Bank of America • Chase
              </div>
              <Link href="/login">
                <Button variant="ghost" className="text-gray-600 hover:text-blue-600">
                  Sign In
                </Button>
              </Link>
              <Link href="/register">
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5"></div>
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-400/10 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="space-y-6">
                <Badge className="bg-gradient-to-r from-blue-500 to-purple-500 text-white border-0 px-4 py-2">
                  <Award className="h-4 w-4 mr-2" />
                  #1 Digital Bank 2024
                </Badge>
                <h1 className="text-5xl lg:text-7xl font-bold leading-tight">
                  <span className="bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 bg-clip-text text-transparent">
                    Banking
                  </span>
                  <br />
                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    Reimagined
                  </span>
                </h1>
                <p className="text-xl text-gray-600 leading-relaxed">
                  Experience the future of banking with our award-winning platform. 
                  Secure, intelligent, and designed for your success.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/register">
                  <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-xl px-8 py-4 text-lg">
                    Start Banking Today
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-gray-300 text-gray-700 hover:bg-gray-50 px-8 py-4 text-lg"
                  onClick={() => setIsDemoOpen(true)}
                >
                  <Eye className="mr-2 h-5 w-5" />
                  Watch Demo
                </Button>
              </div>

              <div className="flex items-center space-x-8 pt-8">
                <div className="flex items-center space-x-2">
                  <div className="flex -space-x-2">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full border-2 border-white"></div>
                    ))}
                  </div>
                  <span className="text-sm text-gray-600 ml-2">2M+ happy customers</span>
                </div>
                <div className="flex items-center space-x-1">
                  {[1,2,3,4,5].map(i => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                  <span className="text-sm text-gray-600 ml-2">4.9/5 rating</span>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="relative bg-gradient-to-br from-white to-gray-50 rounded-3xl shadow-2xl p-8 transform rotate-3 hover:rotate-0 transition-transform duration-500">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-3xl"></div>
                <div className="relative space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-gray-900">Account Dashboard</h3>
                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                      <TrendingUp className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4">
                      <p className="text-sm text-gray-600">Total Balance</p>
                      <p className="text-3xl font-bold text-gray-900">$127,543.89</p>
                      <div className="flex items-center mt-2">
                        <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
                        <span className="text-sm text-green-500 font-medium">+8.2% this month</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-white rounded-xl p-4 shadow-sm">
                        <p className="text-xs text-gray-500">Checking</p>
                        <p className="text-lg font-bold text-gray-900">$45,230</p>
                      </div>
                      <div className="bg-white rounded-xl p-4 shadow-sm">
                        <p className="text-xs text-gray-500">Savings</p>
                        <p className="text-lg font-bold text-gray-900">$82,313</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center group">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                  <stat.icon className="h-8 w-8 text-white" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Why Choose <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Capital Bankers</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Built for the modern world with cutting-edge technology and user-centric design
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="group cursor-pointer hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border-0 bg-gradient-to-br from-white to-gray-50"
                onMouseEnter={() => setActiveFeature(index)}
              >
                <CardContent className="p-8 text-center">
                  <div className={`w-16 h-16 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Trusted by <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Millions</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              See what our customers are saying about their Capital Bankers experience
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="bg-white shadow-lg border-0 hover:shadow-xl transition-shadow duration-300">
                <CardContent className="p-8">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-1">
                      {[1,2,3,4,5].map(i => (
                        <Star 
                          key={i} 
                          className={`h-5 w-5 ${i <= testimonial.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                        />
                      ))}
                    </div>
                    {testimonial.verified && (
                      <Badge className="bg-green-100 text-green-800 border-green-200">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Verified
                      </Badge>
                    )}
                  </div>
                  
                  <blockquote className="text-gray-700 mb-6 leading-relaxed">
                    "{testimonial.text}"
                  </blockquote>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-gray-900">{testimonial.name}</div>
                      <div className="text-sm text-gray-600">{testimonial.role}</div>
                      <div className="text-xs text-gray-500">{testimonial.location}</div>
                    </div>
                    <div className="text-xs text-gray-500 text-right">
                      {testimonial.date}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/5 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl"></div>
        
        <div className="relative max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl lg:text-5xl font-bold mb-6">
            Ready to Transform Your Banking?
          </h2>
          <p className="text-xl text-blue-100 mb-8 leading-relaxed">
            Join millions of satisfied customers and experience the future of banking with Capital Bankers today. 
            Get started in minutes with our simple onboarding process.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-4 text-lg font-semibold">
                Open Your Account
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 px-8 py-4 text-lg">
              <HeadphonesIcon className="mr-2 h-5 w-5" />
              Talk to Expert
            </Button>
          </div>

          <div className="mt-12 flex items-center justify-center space-x-8 text-sm text-blue-100">
            <div className="flex items-center">
              <Lock className="h-4 w-4 mr-2" />
              Bank-grade security
            </div>
            <div className="flex items-center">
              <Zap className="h-4 w-4 mr-2" />
              Instant setup
            </div>
            <div className="flex items-center">
              <HeadphonesIcon className="h-4 w-4 mr-2" />
              24/7 support
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                  <Wallet className="h-6 w-6 text-white" />
                </div>
                <span className="text-2xl font-bold">Capital Bankers</span>
              </div>
              <p className="text-gray-400">
                The future of banking, designed for you.
              </p>
              <p className="text-xs text-gray-500 mt-2">
                In partnership with Capital One, Bank of America, Chase & trusted financial institutions
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Products</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/products/personal" className="hover:text-white transition-colors">Personal Banking</Link></li>
                <li><Link href="/products/business" className="hover:text-white transition-colors">Business Banking</Link></li>
                <li><Link href="/products/investments" className="hover:text-white transition-colors">Investments</Link></li>
                <li><Link href="/products/cards" className="hover:text-white transition-colors">Credit Cards</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/support/help" className="hover:text-white transition-colors">Help Center</Link></li>
                <li><Link href="/support/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
                <li><Link href="/support/security" className="hover:text-white transition-colors">Security</Link></li>
                <li><Link href="/support/privacy" className="hover:text-white transition-colors">Privacy</Link></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/company/about" className="hover:text-white transition-colors">About Us</Link></li>
                <li><Link href="/company/careers" className="hover:text-white transition-colors">Careers</Link></li>
                <li><Link href="/company/press" className="hover:text-white transition-colors">Press</Link></li>
                <li><Link href="/company/blog" className="hover:text-white transition-colors">Blog</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Capital Bankers. All rights reserved.</p>
          </div>
        </div>
      </footer>
      
      {/* Demo Video Modal */}
      <DemoVideoModal 
        isOpen={isDemoOpen} 
        onClose={() => setIsDemoOpen(false)} 
      />
    </div>
  );
}