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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { internationalWireSchema, type InternationalWireData, type Account } from "@shared/schema";
import { formatCurrency } from "@/lib/auth";
import { Globe, DollarSign, AlertTriangle, CheckCircle, Info } from "lucide-react";

interface InternationalWireModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const currencies = [
  { code: "USD", name: "US Dollar" },
  { code: "EUR", name: "Euro" },
  { code: "GBP", name: "British Pound" },
  { code: "CAD", name: "Canadian Dollar" },
  { code: "JPY", name: "Japanese Yen" },
  { code: "AUD", name: "Australian Dollar" },
  { code: "CHF", name: "Swiss Franc" },
];

const countries = [
  "United Kingdom", "Canada", "Germany", "France", "Italy", "Spain", "Netherlands",
  "Switzerland", "Australia", "Japan", "Singapore", "Hong Kong", "Sweden", "Norway",
  "Denmark", "Belgium", "Austria", "Ireland", "Finland", "Portugal", "Other"
];

export function InternationalWireModal({ open, onOpenChange }: InternationalWireModalProps) {
  const [step, setStep] = useState<"form" | "review" | "success">("form");
  const [wireData, setWireData] = useState<InternationalWireData | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: accounts } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const form = useForm<InternationalWireData>({
    resolver: zodResolver(internationalWireSchema),
    defaultValues: {
      amount: "",
      currency: "USD",
      recipientName: "",
      recipientAddress: "",
      recipientAccountNumber: "",
      recipientBankName: "",
      recipientBankAddress: "",
      swiftCode: "",
      iban: "",
      purpose: "",
      reference: "",
      instructions: "",
    },
  });

  const internationalWireMutation = useMutation({
    mutationFn: async (data: InternationalWireData) => {
      const response = await apiRequest("POST", "/api/wire-transfers/international", data);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/wire-transfers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      setStep("success");
      toast({
        title: "International Wire Transfer Initiated",
        description: "Your international wire transfer has been successfully submitted for processing.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Wire Transfer Failed",
        description: error.message || "Failed to process international wire transfer. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InternationalWireData) => {
    setWireData(data);
    setStep("review");
  };

  const handleConfirm = () => {
    if (wireData) {
      internationalWireMutation.mutate(wireData);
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
    return Math.ceil(amount / 500) * 45.00;
  };
  const fee = calculateFee(wireAmount);
  const totalAmount = wireAmount + fee;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Globe className="h-5 w-5 mr-2 text-green-600" />
            International Wire Transfer
          </DialogTitle>
          <DialogDescription>
            Send money to accounts worldwide using international wire transfer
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

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="amount"
                      render={({ field }) => {
                        const currentAmount = parseFloat(field.value || "0");
                        const currentFee = currentAmount > 0 ? Math.ceil(currentAmount / 500) * 45.00 : 0;
                        return (
                          <FormItem>
                            <FormLabel>Wire Amount</FormLabel>
                            <FormControl>
                              <Input placeholder="0.00" {...field} />
                            </FormControl>
                            {currentAmount > 0 && (
                              <div className="text-sm text-gray-600 mt-1">
                                Estimated fee: {formatCurrency(currentFee)} (${formatCurrency(45)} per $500 or fraction thereof)
                              </div>
                            )}
                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />

                    <FormField
                      control={form.control}
                      name="currency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Currency</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select currency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {currencies.map((currency) => (
                                <SelectItem key={currency.code} value={currency.code}>
                                  {currency.code} - {currency.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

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
                            <SelectItem value="education">Education/Tuition</SelectItem>
                            <SelectItem value="family_support">Family Support</SelectItem>
                            <SelectItem value="medical">Medical Expenses</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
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
                          <Textarea placeholder="Complete address including country" {...field} />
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
                          <Input placeholder="Account number or IBAN" {...field} />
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
                          <Input placeholder="Full bank name" {...field} />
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
                          <Textarea placeholder="Bank's complete address including country" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="swiftCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>SWIFT/BIC Code</FormLabel>
                          <FormControl>
                            <Input placeholder="8 or 11 character SWIFT code" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="iban"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>IBAN (if applicable)</FormLabel>
                          <FormControl>
                            <Input placeholder="International Bank Account Number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="bg-blue-50 p-3 rounded-lg">
                    <div className="flex items-start">
                      <Info className="h-4 w-4 text-blue-600 mt-0.5 mr-2" />
                      <div className="text-sm text-blue-800">
                        <p className="font-medium">SWIFT Code Required</p>
                        <p>All international wire transfers require a valid SWIFT/BIC code. Contact the recipient's bank if you need this information.</p>
                      </div>
                    </div>
                  </div>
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
                          <Textarea placeholder="Any special instructions for the correspondent or recipient bank" {...field} />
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
                    <span className="font-medium">{formatCurrency(wireAmount)} {wireData.currency}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>International Wire Fee:</span>
                    <span className="font-medium">{formatCurrency(fee)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Total Debit Amount (USD):</span>
                    <span>{formatCurrency(totalAmount)}</span>
                  </div>
                  <div className="bg-green-50 p-3 rounded-lg mt-4">
                    <p className="text-sm text-green-800">
                      <strong>Processing Time:</strong> 1-3 business days<br />
                      <strong>Exchange Rate:</strong> Current market rate applied at time of processing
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
                  <div>
                    <Label className="text-gray-600">Currency:</Label>
                    <p className="font-medium">{wireData.currency}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Amount:</Label>
                    <p className="font-medium">{formatCurrency(wireAmount)} {wireData.currency}</p>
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
                    <Label className="text-gray-600">SWIFT Code:</Label>
                    <p className="font-medium">{wireData.swiftCode}</p>
                  </div>
                  {wireData.iban && (
                    <div className="col-span-2">
                      <Label className="text-gray-600">IBAN:</Label>
                      <p className="font-medium">{wireData.iban}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Warnings */}
            <div className="space-y-3">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-start">
                  <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5 mr-3" />
                  <div className="text-sm">
                    <p className="font-medium text-yellow-800">Important Notice</p>
                    <p className="text-yellow-700 mt-1">
                      International wire transfers are typically irreversible and may be subject to correspondent bank fees. 
                      Please verify all recipient and bank information carefully before confirming.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start">
                  <Info className="h-5 w-5 text-blue-600 mt-0.5 mr-3" />
                  <div className="text-sm">
                    <p className="font-medium text-blue-800">Exchange Rate Information</p>
                    <p className="text-blue-700 mt-1">
                      The exchange rate will be determined at the time of processing and may differ from current rates. 
                      Additional correspondent bank fees may apply.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-4">
              <Button type="button" variant="outline" onClick={() => setStep("form")}>
                Back to Edit
              </Button>
              <Button 
                onClick={handleConfirm} 
                disabled={internationalWireMutation.isPending}
              >
                {internationalWireMutation.isPending ? "Processing..." : "Confirm & Send Wire"}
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
              <h3 className="text-lg font-semibold text-gray-900">International Wire Transfer Initiated</h3>
              <p className="text-gray-600 mt-2">
                Your international wire transfer has been successfully submitted for processing.
              </p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm text-green-800">
                The transfer will be processed within 1-3 business days. You will receive a confirmation number once processing is complete. 
                Please note that correspondent bank fees may apply.
              </p>
            </div>
            <Button onClick={handleClose} className="w-full">
              Close
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}