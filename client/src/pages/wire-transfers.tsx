import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Navigation } from "@/components/layout/navigation";
import { DomesticWireModal } from "@/components/modals/domestic-wire-modal";
import { InternationalWireModal } from "@/components/modals/international-wire-modal";
import { formatCurrency, formatDate } from "@/lib/auth";
import { 
  Globe, 
  MapPin, 
  Clock, 
  DollarSign, 
  CheckCircle, 
  AlertCircle, 
  Loader2,
  Send,
  Building
} from "lucide-react";
import type { WireTransfer } from "@shared/schema";

export default function WireTransfers() {
  const [isDomesticModalOpen, setIsDomesticModalOpen] = useState(false);
  const [isInternationalModalOpen, setIsInternationalModalOpen] = useState(false);

  const { data: wireTransfers, isLoading } = useQuery<WireTransfer[]>({
    queryKey: ["/api/wire-transfers"],
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "pending":
        return <Loader2 className="h-4 w-4 text-yellow-600 animate-spin" />;
      case "failed":
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Wire Transfers</h1>
          <p className="mt-2 text-gray-600">
            Send money domestically and internationally with secure wire transfers
          </p>
        </div>

        {/* Wire Transfer Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader className="pb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <MapPin className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Domestic Wire Transfer</CardTitle>
                  <CardDescription>
                    Send money within the United States
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Processing Time:</span>
                  <span className="font-medium">Same day - 1 business day</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Transfer Fee:</span>
                  <span className="font-medium">$25.00 per $500</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Requirements:</span>
                  <span className="font-medium">Routing & Account Number</span>
                </div>
                <Button 
                  className="w-full mt-4" 
                  onClick={() => setIsDomesticModalOpen(true)}
                >
                  <Send className="h-4 w-4 mr-2" />
                  Send Domestic Wire
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardHeader className="pb-4">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Globe className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">International Wire Transfer</CardTitle>
                  <CardDescription>
                    Send money to accounts worldwide
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Processing Time:</span>
                  <span className="font-medium">1-3 business days</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Transfer Fee:</span>
                  <span className="font-medium">$45.00 per $500</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Requirements:</span>
                  <span className="font-medium">SWIFT Code & Account Details</span>
                </div>
                <Button 
                  className="w-full mt-4" 
                  onClick={() => setIsInternationalModalOpen(true)}
                >
                  <Globe className="h-4 w-4 mr-2" />
                  Send International Wire
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Wire Transfer History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Building className="h-5 w-5 mr-2" />
              Wire Transfer History
            </CardTitle>
            <CardDescription>
              Track your domestic and international wire transfers
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                Loading wire transfers...
              </div>
            ) : wireTransfers && wireTransfers.length > 0 ? (
              <div className="space-y-4">
                {wireTransfers.map((wire) => (
                  <div key={wire.id} className="border rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <div className="flex items-center space-x-2">
                            {wire.wireType === "international" ? (
                              <Globe className="h-4 w-4 text-green-600" />
                            ) : (
                              <MapPin className="h-4 w-4 text-blue-600" />
                            )}
                            <span className="font-medium text-sm text-gray-900">
                              {wire.wireType === "international" ? "International" : "Domestic"} Wire Transfer
                            </span>
                          </div>
                          <Badge className={getStatusColor(wire.status)}>
                            {getStatusIcon(wire.status)}
                            <span className="ml-1 capitalize">{wire.status}</span>
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Recipient:</span>
                            <div className="font-medium">{wire.recipientName}</div>
                            <div className="text-gray-500">{wire.recipientBankName}</div>
                          </div>
                          
                          <div>
                            <span className="text-gray-600">Amount:</span>
                            <div className="font-medium">
                              {formatCurrency(wire.wireAmount)} {wire.currency}
                              {wire.currency !== "USD" && wire.exchangeRate && (
                                <div className="text-xs text-gray-500">
                                  Rate: {parseFloat(wire.exchangeRate).toFixed(4)}
                                </div>
                              )}
                            </div>
                            <div className="text-gray-500">
                              Fee: {formatCurrency(wire.fee)}
                            </div>
                          </div>
                          
                          <div>
                            <span className="text-gray-600">Date:</span>
                            <div className="font-medium">{formatDate(wire.createdAt)}</div>
                            {wire.estimatedArrival && (
                              <div className="text-gray-500 text-xs">
                                Est. arrival: {formatDate(wire.estimatedArrival)}
                              </div>
                            )}
                          </div>
                        </div>

                        {wire.confirmationNumber && (
                          <div className="mt-3 pt-3 border-t">
                            <span className="text-gray-600 text-sm">Confirmation Number:</span>
                            <code className="ml-2 px-2 py-1 bg-gray-100 rounded text-sm font-mono">
                              {wire.confirmationNumber}
                            </code>
                          </div>
                        )}

                        {wire.purpose && (
                          <div className="mt-2">
                            <span className="text-gray-600 text-sm">Purpose:</span>
                            <span className="ml-2 text-sm">{wire.purpose}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Building className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No wire transfers yet</h3>
                <p className="text-gray-600 mb-4">
                  Start sending money domestically or internationally with secure wire transfers
                </p>
                <div className="flex justify-center space-x-4">
                  <Button onClick={() => setIsDomesticModalOpen(true)}>
                    Send Domestic Wire
                  </Button>
                  <Button variant="outline" onClick={() => setIsInternationalModalOpen(true)}>
                    Send International Wire
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <DomesticWireModal 
        open={isDomesticModalOpen} 
        onOpenChange={setIsDomesticModalOpen} 
      />
      <InternationalWireModal 
        open={isInternationalModalOpen} 
        onOpenChange={setIsInternationalModalOpen} 
      />
    </div>
  );
}