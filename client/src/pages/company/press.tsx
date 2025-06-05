import { Navigation } from "@/components/layout/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Calendar, ExternalLink, Download, Mail, Phone } from "lucide-react";

export default function Press() {
  const pressReleases = [
    {
      date: "December 15, 2024",
      title: "Capital Bankers Launches Advanced Cryptocurrency Trading Platform",
      excerpt: "New platform offers secure trading of Bitcoin, Ethereum, and other major cryptocurrencies with institutional-grade security.",
      category: "Product Launch",
      link: "#"
    },
    {
      date: "November 22, 2024",
      title: "Capital Bankers Expands Partnership Network with Major Banks",
      excerpt: "Strategic partnerships with Capital One, Bank of America, and Chase enhance customer access to 55,000+ fee-free ATMs nationwide.",
      category: "Partnership",
      link: "#"
    },
    {
      date: "October 8, 2024",
      title: "Capital Bankers Achieves SOC 2 Type II Compliance",
      excerpt: "Independent audit confirms our commitment to the highest standards of security, availability, and confidentiality.",
      category: "Security",
      link: "#"
    },
    {
      date: "September 18, 2024",
      title: "Capital Bankers Introduces Zero-Fee Business Banking",
      excerpt: "New business banking platform eliminates monthly fees and transaction costs for small and medium enterprises.",
      category: "Product Launch",
      link: "#"
    },
    {
      date: "August 30, 2024",
      title: "Capital Bankers Reaches 250,000 Customer Milestone",
      excerpt: "Digital-first banking platform continues rapid growth with focus on customer experience and innovative financial products.",
      category: "Milestone",
      link: "#"
    },
    {
      date: "July 12, 2024",
      title: "Capital Bankers Named 'Best Digital Bank' by FinTech Awards",
      excerpt: "Recognition highlights our commitment to innovation, customer service, and transparent banking practices.",
      category: "Award",
      link: "#"
    }
  ];

  const mediaKit = [
    {
      title: "Company Logo Package",
      description: "High-resolution logos in various formats (PNG, SVG, EPS)",
      size: "2.4 MB",
      type: "ZIP"
    },
    {
      title: "Executive Headshots",
      description: "Professional photos of leadership team",
      size: "8.7 MB",
      type: "ZIP"
    },
    {
      title: "Company Fact Sheet",
      description: "Key statistics, milestones, and company overview",
      size: "1.2 MB",
      type: "PDF"
    },
    {
      title: "Brand Guidelines",
      description: "Complete brand usage guidelines and style guide",
      size: "5.3 MB",
      type: "PDF"
    }
  ];

  const awards = [
    {
      year: "2024",
      award: "Best Digital Bank",
      organization: "FinTech Innovation Awards",
      category: "Consumer Banking"
    },
    {
      year: "2024",
      award: "Customer Choice Award",
      organization: "Banking Technology Review",
      category: "Mobile Banking"
    },
    {
      year: "2023",
      award: "Rising Star in FinTech",
      organization: "Financial Services Forum",
      category: "Digital Innovation"
    },
    {
      year: "2023",
      award: "Excellence in Security",
      organization: "Cybersecurity Excellence Awards",
      category: "Financial Services"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">Press Center</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Stay updated with the latest news, announcements, and milestones from Capital Bankers. 
            Access our media resources and connect with our communications team.
          </p>
        </div>

        {/* Recent News */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Recent News</h2>
          <div className="space-y-6">
            {pressReleases.map((release, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-2">
                        <Badge variant="secondary">{release.category}</Badge>
                        <div className="flex items-center text-sm text-gray-500">
                          <Calendar className="h-4 w-4 mr-1" />
                          {release.date}
                        </div>
                      </div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-2">{release.title}</h3>
                      <p className="text-gray-600 mb-4">{release.excerpt}</p>
                    </div>
                    <div className="mt-4 lg:mt-0 lg:ml-6">
                      <Button variant="outline" size="sm">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Read More
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Media Kit */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Media Kit</CardTitle>
              <p className="text-gray-600">Download our brand assets and company information</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mediaKit.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{item.title}</h4>
                      <p className="text-sm text-gray-600">{item.description}</p>
                      <p className="text-xs text-gray-500 mt-1">{item.type} • {item.size}</p>
                    </div>
                    <Button size="sm" variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Media Contact</CardTitle>
              <p className="text-gray-600">Get in touch with our communications team</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Press Inquiries</h4>
                <div className="space-y-2">
                  <div className="flex items-center text-gray-600">
                    <Mail className="h-4 w-4 mr-2" />
                    <span>press@capitalbankers.com</span>
                  </div>
                  <div className="flex items-center text-gray-600">
                    <Phone className="h-4 w-4 mr-2" />
                    <span>1-800-PRESS-CB</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Sarah Mitchell</h4>
                <p className="text-gray-600 text-sm mb-2">Director of Communications</p>
                <div className="space-y-1">
                  <div className="flex items-center text-gray-600 text-sm">
                    <Mail className="h-3 w-3 mr-2" />
                    <span>sarah.mitchell@capitalbankers.com</span>
                  </div>
                  <div className="flex items-center text-gray-600 text-sm">
                    <Phone className="h-3 w-3 mr-2" />
                    <span>(555) 123-4567</span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h5 className="font-semibold text-blue-900 mb-2">Media Response Time</h5>
                <p className="text-blue-800 text-sm">
                  We respond to all media inquiries within 2 business hours during standard business hours.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Awards & Recognition */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Awards & Recognition</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {awards.map((award, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="text-2xl font-bold text-blue-600 mb-1">{award.year}</div>
                      <h3 className="font-semibold text-gray-900 mb-1">{award.award}</h3>
                      <p className="text-gray-600 text-sm mb-1">{award.organization}</p>
                      <Badge variant="outline" className="text-xs">{award.category}</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Company Stats */}
        <Card className="mb-16">
          <CardHeader>
            <CardTitle className="text-3xl text-center">By the Numbers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-600 mb-2">250,000+</div>
                <p className="text-gray-600">Active Customers</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-green-600 mb-2">$50B+</div>
                <p className="text-gray-600">Assets Under Management</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-purple-600 mb-2">55,000+</div>
                <p className="text-gray-600">Partner ATMs</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-orange-600 mb-2">99.9%</div>
                <p className="text-gray-600">Uptime</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Need More Information?</h2>
          <p className="text-xl mb-8 opacity-90">
            Our communications team is ready to help with interviews, additional resources, and story opportunities.
          </p>
          <div className="flex justify-center space-x-4">
            <Button size="lg" variant="secondary">
              <Mail className="h-5 w-5 mr-2" />
              Contact Press Team
            </Button>
            <Button size="lg" variant="outline" className="text-white border-white hover:bg-white hover:text-blue-600">
              <Download className="h-5 w-5 mr-2" />
              Download Media Kit
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}