import { Navigation } from "@/components/layout/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { MapPin, Clock, DollarSign, Users, TrendingUp, Heart, Coffee, Laptop } from "lucide-react";

export default function Careers() {
  const jobOpenings = [
    {
      title: "Senior Software Engineer",
      department: "Technology",
      location: "Remote / New York",
      type: "Full-time",
      salary: "$120,000 - $160,000",
      description: "Join our engineering team to build next-generation banking platforms using React, Node.js, and cloud technologies."
    },
    {
      title: "Product Manager",
      department: "Product",
      location: "San Francisco / Remote",
      type: "Full-time",
      salary: "$100,000 - $140,000",
      description: "Drive product strategy and roadmap for our digital banking products, working closely with engineering and design teams."
    },
    {
      title: "Customer Success Manager",
      department: "Customer Experience",
      location: "Chicago / Remote",
      type: "Full-time",
      salary: "$70,000 - $90,000",
      description: "Help our customers achieve their financial goals by providing exceptional service and guidance through their banking journey."
    },
    {
      title: "Data Scientist",
      department: "Analytics",
      location: "Austin / Remote",
      type: "Full-time",
      salary: "$110,000 - $150,000",
      description: "Use machine learning and analytics to improve fraud detection, risk assessment, and customer experience."
    },
    {
      title: "UX/UI Designer",
      department: "Design",
      location: "Remote",
      type: "Full-time",
      salary: "$85,000 - $115,000",
      description: "Design intuitive and accessible banking experiences across web and mobile platforms."
    },
    {
      title: "Compliance Officer",
      department: "Legal & Compliance",
      location: "Washington DC",
      type: "Full-time",
      salary: "$90,000 - $120,000",
      description: "Ensure our banking operations comply with federal and state regulations while supporting business growth."
    }
  ];

  const benefits = [
    {
      icon: <Heart className="h-6 w-6" />,
      title: "Health & Wellness",
      description: "Comprehensive health, dental, and vision insurance plus wellness programs"
    },
    {
      icon: <TrendingUp className="h-6 w-6" />,
      title: "Career Growth",
      description: "Professional development budget and clear advancement paths"
    },
    {
      icon: <Coffee className="h-6 w-6" />,
      title: "Work-Life Balance",
      description: "Flexible hours, unlimited PTO, and remote work options"
    },
    {
      icon: <Laptop className="h-6 w-6" />,
      title: "Tech & Equipment",
      description: "Latest MacBook Pro, monitor, and home office setup allowance"
    }
  ];

  const departments = [
    { name: "Technology", openings: 8, color: "bg-blue-100 text-blue-800" },
    { name: "Product", openings: 3, color: "bg-green-100 text-green-800" },
    { name: "Customer Experience", openings: 5, color: "bg-purple-100 text-purple-800" },
    { name: "Design", openings: 2, color: "bg-orange-100 text-orange-800" },
    { name: "Legal & Compliance", openings: 2, color: "bg-red-100 text-red-800" },
    { name: "Marketing", openings: 3, color: "bg-pink-100 text-pink-800" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">Join Our Team</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            Help us revolutionize banking by building products that make financial services 
            more accessible, transparent, and customer-focused.
          </p>
          <div className="flex justify-center space-x-4">
            <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600">
              View Open Positions
            </Button>
            <Link href="/support/contact">
              <Button size="lg" variant="outline">
                Contact Recruiting
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-16">
          <Card className="text-center">
            <CardContent className="pt-8">
              <div className="text-3xl font-bold text-blue-600 mb-2">23</div>
              <p className="text-gray-600">Open Positions</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-8">
              <div className="text-3xl font-bold text-green-600 mb-2">150+</div>
              <p className="text-gray-600">Team Members</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-8">
              <div className="text-3xl font-bold text-purple-600 mb-2">6</div>
              <p className="text-gray-600">Office Locations</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-8">
              <div className="text-3xl font-bold text-orange-600 mb-2">4.8/5</div>
              <p className="text-gray-600">Employee Rating</p>
            </CardContent>
          </Card>
        </div>

        {/* Departments */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Departments</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {departments.map((dept, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="pt-6">
                  <h3 className="font-semibold text-gray-900 mb-2">{dept.name}</h3>
                  <Badge className={dept.color}>
                    {dept.openings} open{dept.openings !== 1 ? '' : ''}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Benefits */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Why Work With Us</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((benefit, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="pt-8">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4 text-blue-600">
                    {benefit.icon}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{benefit.title}</h3>
                  <p className="text-gray-600 text-sm">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Job Openings */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Open Positions</h2>
          <div className="space-y-6">
            {jobOpenings.map((job, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-2">
                        <h3 className="text-xl font-semibold text-gray-900">{job.title}</h3>
                        <Badge variant="secondary">{job.department}</Badge>
                      </div>
                      <p className="text-gray-600 mb-4">{job.description}</p>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <MapPin className="h-4 w-4" />
                          <span>{job.location}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4" />
                          <span>{job.type}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <DollarSign className="h-4 w-4" />
                          <span>{job.salary}</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 lg:mt-0 lg:ml-6">
                      <Button>Apply Now</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Culture Section */}
        <Card className="mb-16 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <CardContent className="p-12 text-center">
            <h2 className="text-3xl font-bold mb-6">Our Culture</h2>
            <p className="text-xl mb-8 opacity-90 max-w-3xl mx-auto">
              We believe in innovation, collaboration, and making a positive impact on people's financial lives. 
              Join a team that values diversity, creativity, and continuous learning.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div>
                <Users className="h-12 w-12 mx-auto mb-4 opacity-90" />
                <h4 className="font-semibold mb-2">Collaborative</h4>
                <p className="text-sm opacity-75">Cross-functional teams working together</p>
              </div>
              <div>
                <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-90" />
                <h4 className="font-semibold mb-2">Growth-Oriented</h4>
                <p className="text-sm opacity-75">Continuous learning and development</p>
              </div>
              <div>
                <Heart className="h-12 w-12 mx-auto mb-4 opacity-90" />
                <h4 className="font-semibold mb-2">Purpose-Driven</h4>
                <p className="text-sm opacity-75">Making financial services better for everyone</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to Join Us?</h2>
          <p className="text-xl text-gray-600 mb-8">
            Don't see the perfect role? We're always looking for talented people.
          </p>
          <div className="flex justify-center space-x-4">
            <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600">
              Send Your Resume
            </Button>
            <Link href="/support/contact">
              <Button size="lg" variant="outline">
                Contact Recruiting Team
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}