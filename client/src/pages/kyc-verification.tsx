import { useAuth } from "@/hooks/use-auth";
import { KYCVerification } from "@/components/kyc/kyc-verification";
import { Navigation } from "@/components/layout/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield, AlertTriangle, CheckCircle, Clock } from "lucide-react";

export default function KYCVerificationPage() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-12">
            <p>Please log in to access KYC verification.</p>
          </div>
        </div>
      </div>
    );
  }

  const getKYCStatusAlert = () => {
    switch (user.kycStatus) {
      case "verified":
        return (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Your KYC verification is complete. All banking features are now available.
            </AlertDescription>
          </Alert>
        );
      case "rejected":
        return (
          <Alert className="border-red-200 bg-red-50">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              Your KYC verification was rejected. Please contact support or resubmit with correct information.
            </AlertDescription>
          </Alert>
        );
      case "requires_review":
        return (
          <Alert className="border-yellow-200 bg-yellow-50">
            <Clock className="h-4 w-4 text-yellow-600" />
            <AlertDescription className="text-yellow-800">
              Your KYC verification is under review. We'll notify you once the review is complete.
            </AlertDescription>
          </Alert>
        );
      default:
        return (
          <Alert className="border-blue-200 bg-blue-50">
            <Shield className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              Complete your KYC verification to unlock all banking features and enable account funding.
            </AlertDescription>
          </Alert>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">KYC Verification</h1>
            <p className="text-gray-600 mt-2">Complete your Know Your Customer verification to unlock all banking features</p>
          </div>
        {/* Status Alert */}
        {getKYCStatusAlert()}

        {/* Account Balance Notice */}
        {user.kycStatus !== "verified" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-orange-600">
                <AlertTriangle className="mr-2 h-5 w-5" />
                Account Funding Notice
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-2">
                New accounts start with $0.00 balance. Account funding and most banking features require KYC verification.
              </p>
              <p className="text-sm text-gray-500">
                This ensures compliance with banking regulations and protects your account security.
              </p>
            </CardContent>
          </Card>
        )}

        {/* KYC Verification Component */}
        <KYCVerification 
          userId={user.id}
          currentStatus={user.kycStatus || "pending"}
        />

        {/* Information Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="mr-2 h-5 w-5 text-blue-600" />
              Why KYC Verification?
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Regulatory Compliance</h4>
                <p className="text-sm text-gray-600">
                  KYC verification is required by federal banking regulations to prevent fraud and money laundering.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Account Security</h4>
                <p className="text-sm text-gray-600">
                  Verification helps protect your account from unauthorized access and ensures secure transactions.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Full Feature Access</h4>
                <p className="text-sm text-gray-600">
                  Complete verification unlocks wire transfers, higher limits, and all premium banking features.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Faster Processing</h4>
                <p className="text-sm text-gray-600">
                  Verified accounts enjoy faster transaction processing and reduced holds on deposits.
                </p>
              </div>
            </div>
            
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2">Data Protection</h4>
              <p className="text-sm text-blue-800">
                All personal information is encrypted and stored securely. We comply with all privacy regulations 
                and never share your information without your consent.
              </p>
            </div>
          </CardContent>
        </Card>
        </div>
      </div>
    </div>
  );
}