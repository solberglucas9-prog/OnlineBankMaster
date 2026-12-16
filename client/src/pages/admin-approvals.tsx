import React from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, XCircle, Clock, DollarSign, Shield, AlertTriangle } from "lucide-react";

interface AdminApproval {
  id: number;
  userId: number;
  transactionType: string;
  transactionId: number;
  amount: string;
  currency: string;
  requestDetails: string;
  status: string;
  adminUserId?: number;
  adminNotes?: string;
  rejectionReason?: string;
  approvedAt?: string;
  rejectedAt?: string;
  createdAt: string;
  updatedAt: string;
  hasReceipt?: boolean;
  receiptFileName?: string | null;
}

export default function AdminApprovals() {
  const { toast } = useToast();
  const [selectedApproval, setSelectedApproval] = React.useState<AdminApproval | null>(null);
  const [adminNotes, setAdminNotes] = React.useState("");
  const [rejectionReason, setRejectionReason] = React.useState("");

  const { data: approvals, isLoading } = useQuery<any>({
    queryKey: ["/api/admin/approvals/pending"],
  });

  const approvalMutation = useMutation({
    mutationFn: async ({ id, status, adminNotes, rejectionReason }: { 
      id: number; 
      status: string; 
      adminNotes?: string; 
      rejectionReason?: string; 
    }) => {
      return apiRequest(`/api/admin/approvals/${id}`, {
        method: "PATCH",
        body: { status, adminNotes, rejectionReason },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/approvals/pending"] });
      setSelectedApproval(null);
      setAdminNotes("");
      setRejectionReason("");
      toast({
        title: "Success",
        description: "Approval processed successfully",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleApprove = (approval: AdminApproval) => {
    approvalMutation.mutate({
      id: approval.id,
      status: "approved",
      adminNotes: adminNotes,
    });
  };

  const handleReject = (approval: AdminApproval) => {
    if (!rejectionReason.trim()) {
      toast({
        title: "Error",
        description: "Rejection reason is required",
        variant: "destructive",
      });
      return;
    }
    
    approvalMutation.mutate({
      id: approval.id,
      status: "rejected",
      adminNotes: adminNotes,
      rejectionReason: rejectionReason,
    });
  };

  const getTransactionTypeIcon = (type: string) => {
    switch (type) {
      case "crypto_deposit":
        return <DollarSign className="h-4 w-4 text-green-600" />;
      case "crypto_withdrawal":
        return <DollarSign className="h-4 w-4 text-red-600" />;
      case "wire_transfer":
        return <Shield className="h-4 w-4 text-blue-600" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
    }
  };

  const getTransactionTypeLabel = (type: string) => {
    switch (type) {
      case "crypto_deposit":
        return "Crypto Deposit";
      case "crypto_withdrawal":
        return "Crypto Withdrawal";
      case "wire_transfer":
      case "wire_transfer_domestic":
      case "wire_transfer_international":
        return "Wire Transfer";
      case "large_transfer":
        return "Large Transfer";
      case "enhanced_large_transfer":
        return "Enhanced Large Transfer";
      case "large_bill_payment":
        return "Large Bill Payment";
      case "enhanced_bill_payment":
        return "Enhanced Bill Payment";
      case "zelle_deposit":
        return "Zelle Deposit";
      case "paypal_deposit":
        return "PayPal Deposit";
      default:
        return type.replace(/_/g, " ").replace(/\b\w/g, l => l.toUpperCase());
    }
  };

  const parseRequestDetails = (details: string) => {
    try {
      return JSON.parse(details);
    } catch {
      return {};
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading pending approvals...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Shield className="h-8 w-8 text-blue-600" />
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Admin Approvals
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Review and process pending deposit/withdrawal requests
          </p>
        </div>
      </div>

      {approvals?.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Pending Approvals</h3>
            <p className="text-gray-600 dark:text-gray-400">
              All transactions have been processed.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {approvals?.map((approval: AdminApproval) => {
            const details = parseRequestDetails(approval.requestDetails);
            const isSelected = selectedApproval?.id === approval.id;
            
            return (
              <Card key={approval.id} className={`transition-all ${isSelected ? 'ring-2 ring-blue-500' : ''}`}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getTransactionTypeIcon(approval.transactionType)}
                      <div>
                        <CardTitle className="text-lg">
                          {getTransactionTypeLabel(approval.transactionType)}
                        </CardTitle>
                        <CardDescription>
                          Transaction ID: {approval.transactionId} • User ID: {approval.userId}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-2xl font-bold text-green-600">
                          ${approval.amount}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {approval.currency}
                        </div>
                      </div>
                      <Badge variant="outline" className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {approval.status}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-4">
                    {/* Transaction Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div>
                        <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Requested
                        </Label>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {new Date(approval.createdAt).toLocaleString()}
                        </div>
                      </div>
                      
                      {approval.transactionType.includes("crypto") && (
                        <>
                          <div>
                            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                              Cryptocurrency
                            </Label>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              {details.cryptocurrency}
                            </div>
                          </div>
                          <div>
                            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                              Amount
                            </Label>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              {details.cryptoAmount} {details.cryptocurrency}
                            </div>
                          </div>
                          <div>
                            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                              Exchange Rate
                            </Label>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              ${details.exchangeRate}
                            </div>
                          </div>
                          {details.toAddress && (
                            <div className="md:col-span-2">
                              <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Destination Address
                              </Label>
                              <div className="text-sm text-gray-600 dark:text-gray-400 font-mono break-all">
                                {details.toAddress}
                              </div>
                            </div>
                          )}
                          {details.fromAddress && (
                            <div className="md:col-span-2">
                              <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Source Address
                              </Label>
                              <div className="text-sm text-gray-600 dark:text-gray-400 font-mono break-all">
                                {details.fromAddress}
                              </div>
                            </div>
                          )}
                          {approval.transactionType === "crypto_deposit" && (
                            <div className="md:col-span-2">
                              <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Deposit Receipt
                              </Label>
                              {approval.hasReceipt ? (
                                <div>
                                  <a
                                    href={`/api/crypto/transactions/${approval.transactionId}/receipt`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-sm text-blue-600 hover:underline font-medium"
                                  >
                                    View uploaded receipt
                                    {approval.receiptFileName ? ` (${approval.receiptFileName})` : ""}
                                  </a>
                                  <div className="text-xs text-gray-500 dark:text-gray-400">
                                    Verify this receipt matches the external transfer before approving.
                                  </div>
                                </div>
                              ) : (
                                <div className="text-sm text-amber-600 dark:text-amber-400">
                                  No receipt uploaded for this deposit
                                </div>
                              )}
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {/* Action Area */}
                    {isSelected ? (
                      <div className="space-y-4 p-4 border-2 border-blue-200 dark:border-blue-800 rounded-lg">
                        <div>
                          <Label htmlFor="adminNotes">Admin Notes (Optional)</Label>
                          <Textarea
                            id="adminNotes"
                            value={adminNotes}
                            onChange={(e) => setAdminNotes(e.target.value)}
                            placeholder="Add notes about this approval decision..."
                            className="mt-1"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="rejectionReason">Rejection Reason (Required for rejection)</Label>
                          <Textarea
                            id="rejectionReason"
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="Specify why this request is being rejected..."
                            className="mt-1"
                          />
                        </div>
                        
                        <div className="flex gap-3">
                          <Button
                            onClick={() => handleApprove(approval)}
                            disabled={approvalMutation.isPending}
                            className="flex-1 bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Approve
                          </Button>
                          <Button
                            onClick={() => handleReject(approval)}
                            disabled={approvalMutation.isPending}
                            variant="destructive"
                            className="flex-1"
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Reject
                          </Button>
                          <Button
                            onClick={() => {
                              setSelectedApproval(null);
                              setAdminNotes("");
                              setRejectionReason("");
                            }}
                            variant="outline"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <Button
                        onClick={() => setSelectedApproval(approval)}
                        variant="outline"
                        className="w-full"
                      >
                        Review Request
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}