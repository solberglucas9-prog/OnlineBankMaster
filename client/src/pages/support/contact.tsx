import { Navigation } from "@/components/layout/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Phone, Mail, MapPin, Clock, MessageCircle, HeadphonesIcon } from "lucide-react";

export default function Contact() {
  const contactMethods = [
    {
      icon: <Phone className="h-6 w-6" />,
      title: "Phone Support",
      description: "Speak with our customer service team",
      details: "1-800-CAPITAL (1-800-227-4825)",
      hours: "24/7 Available"
    },
    {
      icon: <MessageCircle className="h-6 w-6" />,
      title: "Live Chat",
      description: "Get instant help through our website",
      details: "Available on all pages",
      hours: "24/7 Available"
    },
    {
      icon: <Mail className="h-6 w-6" />,
      title: "Email Support",
      description: "Send us your questions anytime",
      details: "support@capitalbankers.com",
      hours: "Response within 24 hours"
    },
    {
      icon: <MapPin className="h-6 w-6" />,
      title: "Branch Locations",
      description: "Visit us at 2,000+ partner locations",
      details: "Use our branch locator",
      hours: "Mon-Fri 9AM-6PM"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">Contact Us</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            We're here to help with all your banking needs. Choose the contact method that works best for you.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {contactMethods.map((method, index) => (
            <Card key={index} className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="pt-8">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-4 text-blue-600">
                  {method.icon}
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{method.title}</h3>
                <p className="text-gray-600 text-sm mb-2">{method.description}</p>
                <p className="font-medium text-blue-600">{method.details}</p>
                <p className="text-xs text-gray-500 mt-1">{method.hours}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <Card className="p-8">
            <CardHeader>
              <CardTitle className="text-2xl">Send Us a Message</CardTitle>
              <p className="text-gray-600">Fill out the form below and we'll get back to you within 24 hours.</p>
            </CardHeader>
            <CardContent>
              <form className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                    <Input placeholder="Enter your first name" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                    <Input placeholder="Enter your last name" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <Input type="email" placeholder="Enter your email address" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  <Input type="tel" placeholder="Enter your phone number" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                  <Input placeholder="What can we help you with?" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                  <Textarea 
                    placeholder="Please describe your question or concern in detail..."
                    className="min-h-[120px]"
                  />
                </div>
                <Button className="w-full">Send Message</Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-8">
            <Card className="p-8">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center">
                  <Clock className="h-6 w-6 mr-2" />
                  Support Hours
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="font-medium">Phone Support</span>
                    <span className="text-green-600">24/7</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Live Chat</span>
                    <span className="text-green-600">24/7</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Email Support</span>
                    <span>24 hour response</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Branch Locations</span>
                    <span>Mon-Fri 9AM-6PM</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="p-8">
              <CardHeader>
                <CardTitle className="text-2xl">Emergency Contact</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900">Lost or Stolen Cards</h4>
                    <p className="text-blue-600">1-800-LOST-CARD</p>
                    <p className="text-sm text-gray-600">Available 24/7</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Fraud Reporting</h4>
                    <p className="text-blue-600">1-800-FRAUD-99</p>
                    <p className="text-sm text-gray-600">Immediate response team</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Technical Issues</h4>
                    <p className="text-blue-600">1-800-TECH-HELP</p>
                    <p className="text-sm text-gray-600">24/7 technical support</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="p-8 bg-gradient-to-r from-blue-600 to-purple-600 text-white">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center text-white">
                  <HeadphonesIcon className="h-6 w-6 mr-2" />
                  Need Immediate Help?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="mb-4 opacity-90">
                  Call our customer service team right now for immediate assistance with your account.
                </p>
                <Button variant="secondary" size="lg" className="w-full">
                  Call 1-800-CAPITAL
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="bg-gray-50 rounded-3xl p-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
            <p className="text-gray-600">Quick answers to common questions</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">How do I reset my password?</h4>
              <p className="text-gray-600 text-sm">Click "Forgot Password" on the login page and follow the instructions sent to your email.</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">What are your fees?</h4>
              <p className="text-gray-600 text-sm">We offer transparent pricing with no hidden fees. Check our fee schedule for complete details.</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">How do I report fraud?</h4>
              <p className="text-gray-600 text-sm">Call our fraud hotline immediately at 1-800-FRAUD-99 or report it through your online account.</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Can I deposit checks online?</h4>
              <p className="text-gray-600 text-sm">Yes! Use our mobile app to deposit checks instantly using your phone's camera.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}