import { Navigation } from "@/components/layout/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Lock, Eye, AlertTriangle, CheckCircle, Smartphone } from "lucide-react";

export default function Security() {
  const securityFeatures = [
    {
      icon: <Lock className="h-8 w-8" />,
      title: "Bank-Level Encryption",
      description: "256-bit SSL encryption protects all data transmission",
      details: "Same security standards used by major financial institutions"
    },
    {
      icon: <Smartphone className="h-8 w-8" />,
      title: "Multi-Factor Authentication",
      description: "Additional security layer for account access",
      details: "SMS, email, and authenticator app options available"
    },
    {
      icon: <Eye className="h-8 w-8" />,
      title: "24/7 Fraud Monitoring",
      description: "Real-time transaction monitoring and alerts",
      details: "Advanced AI detects suspicious activity instantly"
    },
    {
      icon: <Shield className="h-8 w-8" />,
      title: "Zero Liability Protection",
      description: "Full protection against unauthorized transactions",
      details: "You're never responsible for fraudulent charges"
    }
  ];

  const securityTips = [
    "Never share your login credentials with anyone",
    "Use strong, unique passwords for your account",
    "Enable multi-factor authentication for extra security",
    "Check your account statements regularly",
    "Log out completely when using public computers",
    "Keep your contact information updated for alerts",
    "Report suspicious activity immediately",
    "Use official bank apps and websites only"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">Security & Protection</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Your financial security is our top priority. Learn about the multiple layers of protection 
            that keep your money and personal information safe.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {securityFeatures.map((feature, index) => (
            <Card key={index} className="text-center hover:shadow-lg transition-shadow">
              <CardContent className="pt-8">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 text-white">
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 text-sm mb-2">{feature.description}</p>
                <p className="text-xs text-gray-500">{feature.details}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
          <Card className="p-8">
            <CardHeader>
              <CardTitle className="text-2xl flex items-center">
                <AlertTriangle className="h-6 w-6 mr-2 text-orange-600" />
                Fraud Prevention
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">How We Protect You</h4>
                <ul className="space-y-2 text-gray-600">
                  <li>• Real-time transaction monitoring</li>
                  <li>• Machine learning fraud detection</li>
                  <li>• Instant account alerts via SMS and email</li>
                  <li>• Automatic card blocking for suspicious activity</li>
                  <li>• Chip and PIN technology for card transactions</li>
                </ul>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg">
                <h5 className="font-semibold text-orange-900 mb-2">Report Fraud Immediately</h5>
                <p className="text-orange-800 text-sm">
                  If you notice any unauthorized activity, call our fraud hotline at 1-800-FRAUD-99 
                  or report it through your online account.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="p-8">
            <CardHeader>
              <CardTitle className="text-2xl">Security Best Practices</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {securityTips.map((tip, index) => (
                  <li key={index} className="flex items-start">
                    <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-600 text-sm">{tip}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-16">
          <CardHeader>
            <CardTitle className="text-3xl text-center">Data Protection & Privacy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Shield className="h-8 w-8 text-green-600" />
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">FDIC Insured</h4>
                <p className="text-gray-600 text-sm">
                  Your deposits are protected up to $250,000 per depositor through our partner banks.
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Lock className="h-8 w-8 text-blue-600" />
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Data Encryption</h4>
                <p className="text-gray-600 text-sm">
                  All personal information is encrypted both in transit and at rest using industry standards.
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Eye className="h-8 w-8 text-purple-600" />
                </div>
                <h4 className="font-semibold text-gray-900 mb-2">Privacy Controls</h4>
                <p className="text-gray-600 text-sm">
                  You control how your information is used with granular privacy settings.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-16">
          <CardHeader>
            <CardTitle className="text-3xl text-center">Account Security Features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Login Security</h4>
                <ul className="space-y-2 text-gray-600">
                  <li>• Secure password requirements</li>
                  <li>• Account lockout after failed attempts</li>
                  <li>• Session timeout for inactivity</li>
                  <li>• Device recognition and alerts</li>
                  <li>• Secure logout from all devices</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Transaction Security</h4>
                <ul className="space-y-2 text-gray-600">
                  <li>• Transaction limits and controls</li>
                  <li>• Verification for large transfers</li>
                  <li>• Real-time transaction alerts</li>
                  <li>• Secure wire transfer process</li>
                  <li>• Instant card freeze/unfreeze</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="bg-gradient-to-r from-red-600 to-orange-600 rounded-3xl p-12 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Stay Vigilant Against Fraud</h2>
          <p className="text-xl mb-8 opacity-90">
            We'll never ask for your login credentials via email or phone. 
            If someone contacts you claiming to be from Capital Bankers, verify their identity by calling us directly.
          </p>
          <div className="bg-white bg-opacity-20 rounded-2xl p-6 max-w-md mx-auto">
            <h3 className="font-semibold mb-2">Emergency Fraud Hotline</h3>
            <p className="text-2xl font-bold">1-800-FRAUD-99</p>
            <p className="text-sm opacity-90">Available 24/7</p>
          </div>
        </div>
      </div>
    </div>
  );
}