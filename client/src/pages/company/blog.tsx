import { Navigation } from "@/components/layout/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Link } from "wouter";
import { Calendar, User, Clock, Search, TrendingUp, Shield, Smartphone, DollarSign } from "lucide-react";

export default function Blog() {
  const featuredPost = {
    title: "The Future of Digital Banking: 5 Trends to Watch in 2025",
    excerpt: "Explore how artificial intelligence, blockchain technology, and enhanced security measures are reshaping the banking industry and what it means for consumers.",
    author: "Sarah Johnson",
    date: "December 18, 2024",
    readTime: "8 min read",
    category: "Industry Insights",
    image: "/api/placeholder/600/300"
  };

  const blogPosts = [
    {
      title: "How to Build Emergency Savings: A Step-by-Step Guide",
      excerpt: "Learn practical strategies for building and maintaining an emergency fund that can protect you from unexpected financial challenges.",
      author: "Michael Chen",
      date: "December 15, 2024",
      readTime: "6 min read",
      category: "Financial Planning",
      image: "/api/placeholder/400/200"
    },
    {
      title: "Cryptocurrency Integration: What It Means for Traditional Banking",
      excerpt: "Understanding how digital currencies are being integrated into mainstream banking services and the benefits for customers.",
      author: "Lisa Rodriguez",
      date: "December 12, 2024",
      readTime: "7 min read",
      category: "Cryptocurrency",
      image: "/api/placeholder/400/200"
    },
    {
      title: "Small Business Banking: Essential Features Every Entrepreneur Needs",
      excerpt: "Discover the key banking features that can help small businesses manage cash flow, reduce costs, and grow efficiently.",
      author: "David Park",
      date: "December 10, 2024",
      readTime: "5 min read",
      category: "Business Banking",
      image: "/api/placeholder/400/200"
    },
    {
      title: "Understanding Credit Scores: Tips to Improve Your Financial Health",
      excerpt: "A comprehensive guide to understanding credit scores, factors that affect them, and actionable steps to improve your credit rating.",
      author: "Jennifer Wilson",
      date: "December 8, 2024",
      readTime: "9 min read",
      category: "Credit & Loans",
      image: "/api/placeholder/400/200"
    },
    {
      title: "Mobile Banking Security: Protecting Your Financial Data",
      excerpt: "Essential security practices for mobile banking users, including two-factor authentication, secure networks, and fraud prevention.",
      author: "Alex Thompson",
      date: "December 5, 2024",
      readTime: "6 min read",
      category: "Security",
      image: "/api/placeholder/400/200"
    },
    {
      title: "Investment Basics: Getting Started with Your First Portfolio",
      excerpt: "A beginner's guide to investing, covering fundamental concepts, risk management, and strategies for building wealth over time.",
      author: "Rachel Kim",
      date: "December 3, 2024",
      readTime: "10 min read",
      category: "Investment",
      image: "/api/placeholder/400/200"
    }
  ];

  const categories = [
    { name: "Financial Planning", count: 12, icon: <TrendingUp className="h-4 w-4" /> },
    { name: "Security", count: 8, icon: <Shield className="h-4 w-4" /> },
    { name: "Technology", count: 6, icon: <Smartphone className="h-4 w-4" /> },
    { name: "Business Banking", count: 9, icon: <DollarSign className="h-4 w-4" /> },
    { name: "Cryptocurrency", count: 4, icon: <TrendingUp className="h-4 w-4" /> },
    { name: "Investment", count: 7, icon: <DollarSign className="h-4 w-4" /> }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">Capital Bankers Blog</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Stay informed with expert insights on banking, finance, technology, and economic trends. 
            Our team shares knowledge to help you make better financial decisions.
          </p>
          
          {/* Search */}
          <div className="max-w-md mx-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input 
                placeholder="Search articles..." 
                className="pl-10"
              />
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Browse by Category</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-4 text-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-2 text-blue-600">
                    {category.icon}
                  </div>
                  <h3 className="font-semibold text-sm text-gray-900 mb-1">{category.name}</h3>
                  <p className="text-xs text-gray-500">{category.count} articles</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Featured Post */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Featured Article</h2>
          <Card className="overflow-hidden hover:shadow-xl transition-shadow">
            <div className="md:flex">
              <div className="md:w-1/2">
                <div className="h-64 md:h-full bg-gradient-to-br from-blue-500 to-purple-600"></div>
              </div>
              <div className="md:w-1/2 p-8">
                <Badge className="mb-4">{featuredPost.category}</Badge>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{featuredPost.title}</h3>
                <p className="text-gray-600 mb-6">{featuredPost.excerpt}</p>
                
                <div className="flex items-center text-sm text-gray-500 mb-6">
                  <div className="flex items-center mr-6">
                    <User className="h-4 w-4 mr-1" />
                    <span>{featuredPost.author}</span>
                  </div>
                  <div className="flex items-center mr-6">
                    <Calendar className="h-4 w-4 mr-1" />
                    <span>{featuredPost.date}</span>
                  </div>
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    <span>{featuredPost.readTime}</span>
                  </div>
                </div>
                
                <Button>Read Full Article</Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Recent Posts */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Articles</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogPosts.map((post, index) => (
              <Card key={index} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="h-48 bg-gradient-to-br from-gray-200 to-gray-300"></div>
                <CardContent className="p-6">
                  <Badge variant="secondary" className="mb-3">{post.category}</Badge>
                  <h3 className="font-semibold text-gray-900 mb-3 line-clamp-2">{post.title}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">{post.excerpt}</p>
                  
                  <div className="flex items-center text-xs text-gray-500 mb-4">
                    <div className="flex items-center mr-4">
                      <User className="h-3 w-3 mr-1" />
                      <span>{post.author}</span>
                    </div>
                    <div className="flex items-center mr-4">
                      <Calendar className="h-3 w-3 mr-1" />
                      <span>{post.date}</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      <span>{post.readTime}</span>
                    </div>
                  </div>
                  
                  <Button variant="outline" size="sm" className="w-full">
                    Read More
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Newsletter Signup */}
        <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <CardContent className="p-12 text-center">
            <h2 className="text-3xl font-bold mb-4">Stay Updated</h2>
            <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
              Subscribe to our newsletter and get the latest financial insights and banking updates 
              delivered directly to your inbox.
            </p>
            
            <div className="max-w-md mx-auto">
              <div className="flex space-x-4">
                <Input 
                  placeholder="Enter your email address" 
                  className="bg-white text-gray-900"
                />
                <Button variant="secondary">
                  Subscribe
                </Button>
              </div>
              <p className="text-sm opacity-75 mt-3">
                No spam, unsubscribe at any time. We respect your privacy.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Popular Topics */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Popular Topics</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {[
              "Personal Finance", "Mobile Banking", "Investment Tips", "Credit Cards", 
              "Business Loans", "Savings Strategies", "Fraud Prevention", "Cryptocurrency",
              "Financial Planning", "Banking Technology", "Economic Trends", "Tax Planning"
            ].map((topic, index) => (
              <Badge key={index} variant="outline" className="cursor-pointer hover:bg-blue-50">
                {topic}
              </Badge>
            ))}
          </div>
        </div>

        {/* Load More */}
        <div className="text-center mt-12">
          <Button size="lg" variant="outline">
            Load More Articles
          </Button>
        </div>
      </div>
    </div>
  );
}