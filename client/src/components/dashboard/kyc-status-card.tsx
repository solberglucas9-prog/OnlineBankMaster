import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { 
  Shield, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  ArrowRight 
} from "lucide-react";

interface KYCStatusCardProps {
  kycStatus?: string;
  firstName?: string;
}

export function KYCStatusCard({ kycStatus = "pending", firstName }: KYCStatusCardProps) {
  const getStatusConfig = () => {
    switch (kycStatus) {
      case "verified":
        return {
          icon: <CheckCircle className="h-6 w-6 text-green-600" />,
          title: "KYC Verified",
          description: "Your account is fully verified and ready to use.",
          badge: <Badge className="bg-green-100 text-green-800">Verified</Badge>,
          buttonText: "View Details",
          buttonVariant: "outline" as const,
          cardClass: "border-green-200 bg-green-50/50"
        };
      case "rejected":
        return {
          icon: <AlertTriangle className="h-6 w-6 text-red-600" />,
          title: "Verification Required",
          description: "Your verification was declined. Please resubmit with updated information.",
          badge: <Badge className="bg-red-100 text-red-800">Action Required</Badge>,
          buttonText: "Resubmit KYC",
          buttonVariant: "default" as const,
          cardClass: "border-red-200 bg-red-50/50"
        };
      case "requires_review":
        return {
          icon: <Clock className="h-6 w-6 text-yellow-600" />,
          title: "Under Review",
          description: "Your verification is being reviewed. We'll notify you once complete.",
          badge: <Badge className="bg-yellow-100 text-yellow-800">In Review</Badge>,
          buttonText: "View Status",
          buttonVariant: "outline" as const,
          cardClass: "border-yellow-200 bg-yellow-50/50"
        };
      default:
        return {
          icon: <Shield className="h-6 w-6 text-blue-600" />,
          title: "Verification Needed",
          description: "Complete your KYC verification to unlock all banking features and fund your account.",
          badge: <Badge className="bg-blue-100 text-blue-800">Action Required</Badge>,
          buttonText: "Start Verification",
          buttonVariant: "default" as const,
          cardClass: "border-blue-200 bg-blue-50/50"
        };
    }
  };

  const config = getStatusConfig();

  return (
    <Card className={`${config.cardClass} transition-all duration-200 hover:shadow-md`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-3">
            {config.icon}
            <span>{config.title}</span>
          </CardTitle>
          {config.badge}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-gray-600 text-sm">
          {config.description}
        </p>
        
        {kycStatus === "pending" && (
          <div className="bg-white/80 p-3 rounded-lg border">
            <div className="flex items-center text-sm text-gray-700 mb-2">
              <AlertTriangle className="h-4 w-4 text-amber-500 mr-2" />
              <span className="font-medium">Account Balance: $0.00</span>
            </div>
            <p className="text-xs text-gray-500">
              New accounts start with $0.00. Complete KYC to enable deposits and transfers.
            </p>
          </div>
        )}

        <Link href="/kyc-verification">
          <Button 
            variant={config.buttonVariant} 
            className="w-full flex items-center justify-center space-x-2 group"
          >
            <span>{config.buttonText}</span>
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}