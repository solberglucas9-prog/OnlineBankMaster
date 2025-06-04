import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { domesticWireSchema, type DomesticWireData, type Account } from "@shared/schema";
import { formatCurrency } from "@/lib/auth";
import { MapPin, DollarSign, AlertTriangle, CheckCircle, FileText } from "lucide-react";
import { PaymentNoticeModal } from "./payment-notice-modal";

interface DomesticWireModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DomesticWireModal({ open, onOpenChange }: DomesticWireModalProps) {
  const [step, setStep] = useState<"form" | "review" | "success">("form");
  const [wireData, setWireData] = useState<DomesticWireData | null>(null);
  const [createdWireId, setCreatedWireId] = useState<number | null>(null);
  const [showPaymentNotice, setShowPaymentNotice] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: accounts } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const form = useForm<DomesticWireData>({
    resolver: zodResolver(domesticWireSchema),
    defaultValues: {
      amount: "",
      recipientName: "",
      recipientAddress: "",
      recipientAccountNumber: "",
      recipientBankName: "",
      recipientBankAddress: "",
      routingNumber: "",
      purpose: "",
      reference: "",
      instructions: "",
      feePaymentMethod: "third_party",
      feePayerId: "",
    },
  });

  const domesticWireMutation = useMutation({
    mutationFn: async (data: DomesticWireData) => {
      const response = await apiRequest("POST", "/api/wire-transfers/domestic", data);
      return await response.json();
    },
    onSuccess: (response: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/wire-transfers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      setCreatedWireId(response.id);
      setStep("success");
      toast({
        title: "Wire Transfer Initiated",
        description: "Your domestic wire transfer has been successfully submitted for processing.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Wire Transfer Failed",
        description: error.message || "Failed to process wire transfer. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: DomesticWireData) => {
    setWireData(data);
    setStep("review");
  };

  const handleConfirm = () => {
    if (wireData) {
      domesticWireMutation.mutate(wireData);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    setTimeout(() => {
      setStep("form");
      setWireData(null);
      form.reset();
    }, 200);
  };

  const selectedAccount = wireData?.fromAccountId 
    ? accounts?.find(acc => acc.id === wireData.fromAccountId)
    : null;

  const wireAmount = wireData ? parseFloat(wireData.amount) : 0;
  const calculateFee = (amount: number) => {
    if (amount <= 0) return 0;
    return Math.ceil(amount / 500) * 25.00;
  };
  const fee = calculateFee(wireAmount);
  const totalAmount = wireAmount + fee;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <MapPin className="h-5 w-5 mr-2 text-blue-600" />
            Domestic Wire Transfer
          </DialogTitle>
          <DialogDescription>
            Send money within the United States using domestic wire transfer
          </DialogDescription>
        </DialogHeader>

        {step === "form" && (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Transfer Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Transfer Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="fromAccountId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>From Account</FormLabel>
                        <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value?.toString()}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select source account" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {accounts?.map((account) => (
                              <SelectItem key={account.id} value={account.id.toString()}>
                                {account.accountName} - {formatCurrency(account.balance)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => {
                      const currentAmount = parseFloat(field.value || "0");
                      const currentFee = currentAmount > 0 ? Math.ceil(currentAmount / 500) * 25.00 : 0;
                      return (
                        <FormItem>
                          <FormLabel>Wire Amount (USD)</FormLabel>
                          <FormControl>
                            <Input placeholder="0.00" {...field} />
                          </FormControl>
                          {currentAmount > 0 && (
                            <div className="text-sm text-gray-600 mt-1">
                              Estimated fee: {formatCurrency(currentFee)} (${formatCurrency(25)} per $500 or fraction thereof)
                            </div>
                          )}
                          <FormMessage />
                        </FormItem>
                      );
                    }}
                  />

                  <FormField
                    control={form.control}
                    name="purpose"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Purpose of Transfer</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select purpose" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="personal">Personal Transfer</SelectItem>
                            <SelectItem value="business">Business Payment</SelectItem>
                            <SelectItem value="real_estate">Real Estate Transaction</SelectItem>
                            <SelectItem value="investment">Investment</SelectItem>
                            <SelectItem value="loan_payment">Loan Payment</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="feePaymentMethod"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fee Payment Method</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select fee payment method" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="third_party">Third-Party Payment (Recommended)</SelectItem>
                            <SelectItem value="sender_account">From Sender Account</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Third-party payment allows fees to be paid from an external source
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {form.watch("feePaymentMethod") === "third_party" && (
                    <FormField
                      control={form.control}
                      name="feePayerId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Fee Payer ID (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="Third-party payer identifier" {...field} />
                          </FormControl>
                          <FormDescription>
                            Identifier for the external party paying the transfer fees
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </CardContent>
              </Card>

              {/* Recipient Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recipient Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="recipientName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Recipient Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Full name as it appears on account" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="recipientAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Recipient Address</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Complete address" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="recipientAccountNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Recipient Account Number</FormLabel>
                        <FormControl>
                          <Input placeholder="Account number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Bank Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Bank Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="recipientBankName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bank Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Recipient's bank name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="recipientBankAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bank Address</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Bank's complete address" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="routingNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Routing Number</FormLabel>
                        <FormControl>
                          <Input placeholder="9-digit routing number" maxLength={9} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Optional Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Additional Information (Optional)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="reference"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reference Number</FormLabel>
                        <FormControl>
                          <Input placeholder="Invoice number, account reference, etc." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="instructions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Special Instructions</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Any special instructions for the recipient bank" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <div className="flex justify-end space-x-4">
                <Button type="button" variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
                <Button type="submit">
                  Review Transfer
                </Button>
              </div>
            </form>
          </Form>
        )}

        {step === "review" && wireData && (
          <div className="space-y-6">
            {/* Fee Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <DollarSign className="h-5 w-5 mr-2" />
                  Transfer Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Wire Amount:</span>
                    <span className="font-medium">{formatCurrency(wireAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Wire Transfer Fee:</span>
                    <span className="font-medium">{formatCurrency(fee)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Fee Payment:</span>
                    <span>{wireData.feePaymentMethod === "third_party" ? "Third-Party Payment" : "From Sender Account"}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Total Debit Amount:</span>
                    <span>{formatCurrency(wireData.feePaymentMethod === "third_party" ? wireAmount : totalAmount)}</span>
                  </div>
                  {wireData.feePaymentMethod === "third_party" && (
                    <div className="bg-green-50 p-3 rounded-lg mt-2">
                      <p className="text-sm text-green-800">
                        <strong>Fee paid by third party:</strong> Only the wire amount ({formatCurrency(wireAmount)}) will be deducted from your account
                      </p>
                    </div>
                  )}
                  <div className="bg-blue-50 p-3 rounded-lg mt-4">
                    <p className="text-sm text-blue-800">
                      <strong>Processing Time:</strong> Same day to 1 business day
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Transfer Details Review */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Transfer Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <Label className="text-gray-600">From Account:</Label>
                    <p className="font-medium">{selectedAccount?.accountName}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Purpose:</Label>
                    <p className="font-medium">{wireData.purpose}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Recipient Review */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recipient & Bank Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <Label className="text-gray-600">Recipient:</Label>
                    <p className="font-medium">{wireData.recipientName}</p>
                    <p className="text-gray-600 text-xs mt-1">{wireData.recipientAddress}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Bank:</Label>
                    <p className="font-medium">{wireData.recipientBankName}</p>
                    <p className="text-gray-600 text-xs mt-1">{wireData.recipientBankAddress}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Account Number:</Label>
                    <p className="font-medium">{wireData.recipientAccountNumber}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Routing Number:</Label>
                    <p className="font-medium">{wireData.routingNumber}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Warning */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start">
                <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5 mr-3" />
                <div className="text-sm">
                  <p className="font-medium text-yellow-800">Important Notice</p>
                  <p className="text-yellow-700 mt-1">
                    Wire transfers are typically irreversible. Please verify all recipient and bank information carefully before confirming.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-4">
              <Button type="button" variant="outline" onClick={() => setStep("form")}>
                Back to Edit
              </Button>
              <Button 
                onClick={handleConfirm} 
                disabled={domesticWireMutation.isPending}
              >
                {domesticWireMutation.isPending ? "Processing..." : "Confirm & Send Wire"}
              </Button>
            </div>
          </div>
        )}

        {step === "success" && (
          <div className="text-center space-y-6">
            <div className="flex justify-center">
              <CheckCircle className="h-16 w-16 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Wire Transfer Initiated</h3>
              <p className="text-gray-600 mt-2">
                Your domestic wire transfer has been successfully submitted for processing.
              </p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-green-800">
                The transfer will be processed within 1 business day. You will receive a confirmation number once processing is complete.
              </p>
            </div>
            
            {wireData?.feePaymentMethod === "third_party" && createdWireId && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-center justify-center mb-3">
                  <FileText className="h-5 w-5 text-blue-600 mr-2" />
                  <h4 className="font-medium text-blue-900">Third-Party Fee Payment</h4>
                </div>
                <p className="text-sm text-blue-800 mb-3">
                  Generate a written notice for the third party to pay the wire transfer fee.
                </p>
                <Button 
                  onClick={() => setShowPaymentNotice(true)}
                  variant="outline"
                  className="border-blue-300 text-blue-700 hover:bg-blue-100"
                >
                  Generate Payment Notice
                </Button>
              </div>
            )}
            
            <Button onClick={handleClose} className="w-full">
              Close
            </Button>
          </div>
        )}
      </DialogContent>
      
      {/* Payment Notice Modal */}
      {showPaymentNotice && createdWireId && wireData && (
        <PaymentNoticeModal
          isOpen={showPaymentNotice}
          onClose={() => setShowPaymentNotice(false)}
          wireTransferId={createdWireId}
          wireTransferAmount={fee.toString()}
          wireTransferCurrency="USD"
        />
      )}
    </Dialog>
  );
}