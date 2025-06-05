import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { zelleDepositSchema, type ZelleDepositData } from "@shared/schema";
import { Smartphone, Mail, AlertCircle, CheckCircle } from "lucide-react";

interface ZelleDepositModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ZelleDepositModal({ isOpen, onClose }: ZelleDepositModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user accounts
  const { data: accounts } = useQuery({
    queryKey: ["/api/accounts"],
  });

  // Fetch Zelle provider information
  const { data: zelleProvider } = useQuery({
    queryKey: ["/api/payment-providers/zelle"],
  });

  const form = useForm<ZelleDepositData>({
    resolver: zodResolver(zelleDepositSchema),
    defaultValues: {
      accountId: 0,
      amount: "",
      senderEmail: "",
      senderPhone: "",
    },
  });

  const depositMutation = useMutation({
    mutationFn: async (data: ZelleDepositData) => {
      return await apiRequest("/api/payment/zelle/deposit", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({
        title: "Zelle Deposit Initiated",
        description: "Your deposit request has been submitted for processing.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/payment-transactions"] });
      form.reset();
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Deposit Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ZelleDepositData) => {
    depositMutation.mutate(data);
  };

  if (!zelleProvider || !zelleProvider.isActive) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Zelle Deposit Unavailable</DialogTitle>
          </DialogHeader>
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
            <p className="text-gray-600">Zelle deposits are currently unavailable. Please contact support for assistance.</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Smartphone className="h-6 w-6 mr-2 text-blue-600" />
            Zelle Deposit
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Deposit Instructions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Deposit Instructions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-800 mb-2">Step 1: Send via Zelle</h4>
                <div className="space-y-2 text-sm">
                  {zelleProvider.depositEmail && (
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-blue-600" />
                      <span>Email: <strong>{zelleProvider.depositEmail}</strong></span>
                    </div>
                  )}
                  {zelleProvider.depositPhone && (
                    <div className="flex items-center space-x-2">
                      <Smartphone className="h-4 w-4 text-blue-600" />
                      <span>Phone: <strong>{zelleProvider.depositPhone}</strong></span>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-semibold text-green-800 mb-2">Step 2: Complete Form</h4>
                <p className="text-sm text-green-700">
                  After sending the Zelle payment, complete the form with your details to process the deposit.
                </p>
              </div>

              <div className="text-xs text-gray-500 space-y-1">
                <p>• Minimum deposit: ${parseFloat(zelleProvider.minDeposit).toFixed(2)}</p>
                <p>• Maximum deposit: ${parseFloat(zelleProvider.maxDeposit).toFixed(2)}</p>
                <p>• Processing fee: ${parseFloat(zelleProvider.processingFee).toFixed(2)}</p>
                <p>• Processing time: 1-2 business days</p>
              </div>

              {zelleProvider.instructions && (
                <div className="bg-yellow-50 p-3 rounded-lg">
                  <p className="text-sm text-yellow-800">{zelleProvider.instructions}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Deposit Form */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Deposit Details</CardTitle>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="accountId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Deposit to Account</FormLabel>
                        <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select account" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {accounts?.map((account: any) => (
                              <SelectItem key={account.id} value={account.id.toString()}>
                                {account.accountName} - {account.accountNumber}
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
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount Sent</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            className="text-lg font-semibold"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="senderEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Email (used for Zelle)</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="email"
                            placeholder="email@example.com"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="senderPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Your Phone (if used for Zelle)</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="tel"
                            placeholder="(555) 123-4567"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex gap-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={onClose}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={depositMutation.isPending}
                      className="flex-1"
                    >
                      {depositMutation.isPending ? "Processing..." : "Submit Deposit"}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}