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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Professional Background Pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5"></div>
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-400/10 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl"></div>
      
      <Navigation />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-12">
          <div className="text-center space-y-4">
            <h1 className="text-5xl font-black bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
              Wire Transfers
            </h1>
            <p className="text-xl text-slate-600 font-medium max-w-2xl mx-auto">
              Secure domestic and international money transfers
            </p>
            <div className="flex items-center justify-center space-x-2">
              <div className="w-8 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"></div>
              <span className="text-sm font-bold text-slate-500 tracking-[0.2em]">
                GLOBAL BANKING
              </span>
              <div className="w-8 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"></div>
            </div>
          </div>
        </div>

        {/* Wire Transfer Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          <Card className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl shadow-blue-500/10 border-0 hover:shadow-3xl hover:shadow-blue-500/20 transition-all duration-300 transform hover:-translate-y-1">
            <CardHeader className="pb-6">
              <div className="flex items-center space-x-4">
                <div className="p-4 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl shadow-lg">
                  <MapPin className="h-8 w-8 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold text-slate-900">Domestic Wire Transfer</CardTitle>
                  <CardDescription className="text-lg text-slate-600 font-medium">
                    Send money within the United States
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-5">
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-600 font-medium">Processing Time:</span>
                  <span className="font-bold text-slate-900">Same day - 1 business day</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-600 font-medium">Transfer Fee:</span>
                  <span className="font-bold text-green-600">$25.00 per $500</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-600 font-medium">Requirements:</span>
                  <span className="font-bold text-slate-900">Routing & Account Number</span>
                </div>
                <Button 
                  className="w-full mt-6 h-14 text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300" 
                  onClick={() => setIsDomesticModalOpen(true)}
                >
                  <Send className="h-5 w-5 mr-3" />
                  Send Domestic Wire
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl shadow-green-500/10 border-0 hover:shadow-3xl hover:shadow-green-500/20 transition-all duration-300 transform hover:-translate-y-1">
            <CardHeader className="pb-6">
              <div className="flex items-center space-x-4">
                <div className="p-4 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl shadow-lg">
                  <Globe className="h-8 w-8 text-white" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-bold text-slate-900">International Wire Transfer</CardTitle>
                  <CardDescription className="text-lg text-slate-600 font-medium">
                    Send money to accounts worldwide
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-5">
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-600 font-medium">Processing Time:</span>
                  <span className="font-bold text-slate-900">1-3 business days</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-600 font-medium">Transfer Fee:</span>
                  <span className="font-bold text-green-600">$45.00 per $500</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-600 font-medium">Requirements:</span>
                  <span className="font-bold text-slate-900">SWIFT Code & Details</span>
                </div>
                <Button 
                  className="w-full mt-6 h-14 text-lg font-bold bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300" 
                  onClick={() => setIsInternationalModalOpen(true)}
                >
                  <Globe className="h-5 w-5 mr-3" />
                  Send International Wire
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Wire Transfer History */}
        <Card className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl shadow-slate-500/10 border-0">
          <CardHeader className="pb-6">
            <CardTitle className="flex items-center text-2xl font-bold text-slate-900">
              <div className="p-2 bg-gradient-to-r from-slate-600 to-slate-700 rounded-xl mr-3">
                <Building className="h-6 w-6 text-white" />
              </div>
              Wire Transfer History
            </CardTitle>
            <CardDescription className="text-lg text-slate-600 font-medium">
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