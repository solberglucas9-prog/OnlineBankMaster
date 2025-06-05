import { Navigation } from "@/components/layout/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Lock, Eye, Users, Database, Bell } from "lucide-react";

export default function Privacy() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Privacy Policy</h1>
          <p className="text-xl text-gray-600">
            Your privacy is important to us. Learn how we protect and handle your personal information.
          </p>
          <p className="text-sm text-gray-500 mt-2">Last updated: December 2024</p>
        </div>

        <div className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Shield className="h-6 w-6 mr-2 text-blue-600" />
                Information We Collect
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Personal Information</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• Name, address, phone number, and email address</li>
                  <li>• Social Security number and date of birth</li>
                  <li>• Employment information and income details</li>
                  <li>• Account numbers and transaction history</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Technical Information</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• IP address and device information</li>
                  <li>• Browser type and version</li>
                  <li>• Login times and access patterns</li>
                  <li>• Cookies and similar technologies</li>
                </ul>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Eye className="h-6 w-6 mr-2 text-green-600" />
                How We Use Your Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-gray-600">
                <li>• Process transactions and provide banking services</li>
                <li>• Verify your identity and prevent fraud</li>
                <li>• Communicate about your accounts and services</li>
                <li>• Comply with legal and regulatory requirements</li>
                <li>• Improve our products and customer experience</li>
                <li>• Analyze usage patterns and security threats</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-6 w-6 mr-2 text-purple-600" />
                Information Sharing
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">We may share your information with:</h4>
                <ul className="space-y-1 text-gray-600">
                  <li>• Our partner banks (Capital One, Bank of America, Chase)</li>
                  <li>• Service providers who assist in our operations</li>
                  <li>• Government agencies when required by law</li>
                  <li>• Credit reporting agencies for account management</li>
                  <li>• Third parties with your explicit consent</li>
                </ul>
              </div>
              <div className="bg-yellow-50 p-4 rounded-lg">
                <p className="text-sm text-yellow-800">
                  <strong>We never sell your personal information</strong> to third parties for marketing purposes.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Lock className="h-6 w-6 mr-2 text-red-600" />
                Data Security
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-gray-600">
                <li>• 256-bit SSL encryption for all data transmission</li>
                <li>• Multi-factor authentication for account access</li>
                <li>• Regular security audits and monitoring</li>
                <li>• Secure data centers with physical protection</li>
                <li>• Employee background checks and training</li>
                <li>• Incident response and breach notification procedures</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Database className="h-6 w-6 mr-2 text-indigo-600" />
                Data Retention
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                We retain your personal information for as long as necessary to provide services and comply with legal obligations:
              </p>
              <ul className="space-y-1 text-gray-600">
                <li>• Account information: Duration of relationship plus 7 years</li>
                <li>• Transaction records: 7 years from transaction date</li>
                <li>• Identity verification: 5 years from account closure</li>
                <li>• Marketing preferences: Until you opt out</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="h-6 w-6 mr-2 text-orange-600" />
                Your Rights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">You have the right to:</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• Access your personal information</li>
                    <li>• Correct inaccurate data</li>
                    <li>• Request deletion of data</li>
                    <li>• Opt out of marketing communications</li>
                    <li>• Restrict data processing</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Contact us to:</h4>
                  <ul className="space-y-1 text-gray-600">
                    <li>• privacy@capitalbankers.com</li>
                    <li>• 1-800-PRIVACY</li>
                    <li>• Privacy Officer</li>
                    <li>• Capital Bankers</li>
                    <li>• 123 Banking Plaza</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Cookies and Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                We use cookies and similar technologies to enhance your experience and improve our services:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <h5 className="font-semibold text-gray-900 mb-2">Essential Cookies</h5>
                  <p className="text-sm text-gray-600">Required for basic website functionality and security.</p>
                </div>
                <div>
                  <h5 className="font-semibold text-gray-900 mb-2">Analytics Cookies</h5>
                  <p className="text-sm text-gray-600">Help us understand how you use our website.</p>
                </div>
                <div>
                  <h5 className="font-semibold text-gray-900 mb-2">Preference Cookies</h5>
                  <p className="text-sm text-gray-600">Remember your settings and preferences.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="bg-blue-50 p-6 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">Questions About This Policy?</h3>
            <p className="text-blue-800 mb-4">
              If you have questions about our privacy practices or this policy, please contact us at privacy@capitalbankers.com or call 1-800-CAPITAL.
            </p>
            <p className="text-sm text-blue-700">
              We may update this privacy policy periodically. We will notify you of significant changes via email or through our website.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}