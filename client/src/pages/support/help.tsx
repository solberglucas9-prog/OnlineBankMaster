import { Navigation } from "@/components/layout/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Phone, Mail, CreditCard, Shield, DollarSign, Smartphone } from "lucide-react";

export default function Help() {
  const faqs = [
    {
      category: "Account Management",
      icon: <Shield className="h-6 w-6" />,
      questions: [
        { q: "How do I reset my password?", a: "You can reset your password by clicking 'Forgot Password' on the login page or contacting our support team." },
        { q: "How do I update my contact information?", a: "Log into your account and navigate to Profile Settings to update your contact details." },
        { q: "What should I do if my account is locked?", a: "Contact our 24/7 support line at 1-800-CAPITAL for immediate assistance with locked accounts." }
      ]
    },
    {
      category: "Banking Services",
      icon: <DollarSign className="h-6 w-6" />,
      questions: [
        { q: "What are your wire transfer fees?", a: "Domestic wire transfers are $15, international transfers are $45. Visit our fee schedule for complete details." },
        { q: "How long do transfers take?", a: "Internal transfers are instant, external transfers take 1-3 business days, wire transfers are same-day." },
        { q: "What is the daily ATM withdrawal limit?", a: "Standard accounts have a $500 daily limit, Premium accounts have $1,000. Limits can be adjusted upon request." }
      ]
    },
    {
      category: "Digital Banking",
      icon: <Smartphone className="h-6 w-6" />,
      questions: [
        { q: "How do I download the mobile app?", a: "Search 'Capital Bankers' in the App Store or Google Play Store and download our official app." },
        { q: "Is mobile banking secure?", a: "Yes, we use bank-level encryption, biometric authentication, and real-time fraud monitoring." },
        { q: "Can I deposit checks through the app?", a: "Yes, use our mobile check deposit feature available in the app under 'Deposit Checks'." }
      ]
    },
    {
      category: "Security",
      icon: <Shield className="h-6 w-6" />,
      questions: [
        { q: "How do you protect my information?", a: "We use 256-bit SSL encryption, two-factor authentication, and continuous security monitoring." },
        { q: "What should I do if I suspect fraud?", a: "Immediately call our fraud hotline at 1-800-CAPITAL or report it through your online banking account." },
        { q: "How do I enable two-factor authentication?", a: "Go to Security Settings in your account and follow the prompts to set up 2FA via SMS or authenticator app." }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Help Center</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Find answers to common questions and get the help you need with Capital Bankers.
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              type="text"
              placeholder="Search for help topics..."
              className="pl-10 py-3 text-lg"
            />
          </div>
        </div>

        {/* Quick Contact Options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="text-center hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Phone className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Call Support</h3>
              <p className="text-gray-600 mb-4">Speak with our experts</p>
              <p className="font-semibold text-blue-600">1-800-CAPITAL</p>
              <p className="text-sm text-gray-500">Available 24/7</p>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Mail className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Email Support</h3>
              <p className="text-gray-600 mb-4">Get detailed assistance</p>
              <p className="font-semibold text-green-600">support@capitalbankers.com</p>
              <p className="text-sm text-gray-500">Response within 2 hours</p>
            </CardContent>
          </Card>

          <Card className="text-center hover:shadow-lg transition-shadow">
            <CardContent className="pt-6">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CreditCard className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Emergency</h3>
              <p className="text-gray-600 mb-4">Lost card or fraud</p>
              <p className="font-semibold text-purple-600">1-800-FRAUD</p>
              <p className="text-sm text-gray-500">Immediate assistance</p>
            </CardContent>
          </Card>
        </div>

        {/* FAQ Sections */}
        <div className="space-y-8">
          {faqs.map((category, index) => (
            <Card key={index}>
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3 text-blue-600">
                    {category.icon}
                  </div>
                  {category.category}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {category.questions.map((faq, faqIndex) => (
                    <div key={faqIndex} className="border-l-4 border-blue-200 pl-4">
                      <h4 className="font-semibold text-gray-900 mb-2">{faq.q}</h4>
                      <p className="text-gray-600">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}