import { Navigation } from "@/components/layout/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Lock, Eye, Smartphone, AlertTriangle, CheckCircle } from "lucide-react";

export default function Security() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Security Center</h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Your security is our top priority. Learn about our comprehensive protection measures and how to keep your account safe.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          <Card className="border-2 border-green-200 bg-green-50">
            <CardHeader>
              <CardTitle className="flex items-center text-green-800">
                <Shield className="h-6 w-6 mr-2" />
                Bank-Level Security
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start space-x-3">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-semibold">256-bit SSL Encryption</p>
                  <p className="text-sm text-gray-600">All data transmitted between your device and our servers is encrypted</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-semibold">Multi-Factor Authentication</p>
                  <p className="text-sm text-gray-600">Additional verification layers protect your account access</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-semibold">24/7 Fraud Monitoring</p>
                  <p className="text-sm text-gray-600">Advanced AI systems monitor for suspicious activity around the clock</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-orange-200 bg-orange-50">
            <CardHeader>
              <CardTitle className="flex items-center text-orange-800">
                <AlertTriangle className="h-6 w-6 mr-2" />
                Security Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="font-semibold text-orange-800">Stay Protected:</p>
                <ul className="space-y-2 text-sm">
                  <li>• Never share your login credentials with anyone</li>
                  <li>• Always log out when using public computers</li>
                  <li>• Report suspicious emails or texts immediately</li>
                  <li>• Enable account notifications for all transactions</li>
                </ul>
                <p className="text-sm text-orange-700 mt-4">
                  Report fraud immediately: <strong>1-800-FRAUD</strong>
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Lock className="h-6 w-6 mr-2 text-blue-600" />
                Account Protection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm">
                <li>• Strong password requirements</li>
                <li>• Automatic session timeouts</li>
                <li>• Login attempt monitoring</li>
                <li>• Device registration and recognition</li>
                <li>• Real-time fraud detection</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Smartphone className="h-6 w-6 mr-2 text-green-600" />
                Mobile Security
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm">
                <li>• Biometric authentication support</li>
                <li>• App-specific PIN protection</li>
                <li>• Automatic app locking</li>
                <li>• Secure mobile check deposits</li>
                <li>• Push notification alerts</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Eye className="h-6 w-6 mr-2 text-purple-600" />
                Privacy Protection
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm">
                <li>• Data encryption at rest</li>
                <li>• Secure data transmission</li>
                <li>• Limited employee access</li>
                <li>• Regular security audits</li>
                <li>• GDPR compliance</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Security Best Practices</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold text-lg mb-4 text-green-600">What We Do</h3>
                <ul className="space-y-2 text-sm">
                  <li>• Monitor your accounts 24/7 for suspicious activity</li>
                  <li>• Use advanced encryption to protect your data</li>
                  <li>• Require strong authentication for account access</li>
                  <li>• Regularly update our security systems</li>
                  <li>• Train our staff on security protocols</li>
                  <li>• Comply with all banking regulations</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-lg mb-4 text-blue-600">What You Can Do</h3>
                <ul className="space-y-2 text-sm">
                  <li>• Use strong, unique passwords</li>
                  <li>• Enable two-factor authentication</li>
                  <li>• Keep your contact information updated</li>
                  <li>• Review account statements regularly</li>
                  <li>• Report suspicious activity immediately</li>
                  <li>• Keep your devices and browsers updated</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}