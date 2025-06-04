import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  Send, 
  Clock, 
  CheckCircle, 
  ArrowRight,
  Zap,
  DollarSign
} from "lucide-react";
import { formatCurrency } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import type { Account, Payee } from "@shared/schema";

const quickTransferSchema = z.object({
  fromAccountId: z.string().min(1, "Please select an account"),
  toAccountId: z.string().optional(),
  payeeId: z.string().optional(),
  amount: z.string().min(1, "Amount is required"),
  description: z.string().min(1, "Description is required"),
  transferType: z.enum(["account", "payee"]),
});

type QuickTransferForm = z.infer<typeof quickTransferSchema>;

interface QuickTransferProps {
  onComplete?: () => void;
}

export function MobileQuickTransfer({ onComplete }: QuickTransferProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<'amount' | 'recipient' | 'confirm'>('amount');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: accounts = [] } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const { data: payees = [] } = useQuery<Payee[]>({
    queryKey: ["/api/payees"],
  });

  const form = useForm<QuickTransferForm>({
    resolver: zodResolver(quickTransferSchema),
    defaultValues: {
      transferType: "account",
      description: "Quick mobile transfer",
    },
  });

  const transferMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/transfers", data),
    onSuccess: () => {
      toast({
        title: "Transfer Successful",
        description: "Your money has been transferred successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      form.reset();
      setIsOpen(false);
      setStep('amount');
      onComplete?.();
    },
    onError: (error: any) => {
      toast({
        title: "Transfer Failed",
        description: error.message || "Failed to process transfer.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: QuickTransferForm) => {
    if (step === 'amount') {
      setStep('recipient');
      return;
    }
    if (step === 'recipient') {
      setStep('confirm');
      return;
    }
    if (step === 'confirm') {
      const transferData = {
        fromAccountId: parseInt(data.fromAccountId),
        toAccountId: data.transferType === 'account' ? parseInt(data.toAccountId!) : undefined,
        payeeId: data.transferType === 'payee' ? parseInt(data.payeeId!) : undefined,
        amount: data.amount,
        description: data.description,
        type: "debit",
      };
      transferMutation.mutate(transferData);
    }
  };

  const selectedFromAccount = accounts.find(acc => acc.id === parseInt(form.watch('fromAccountId') || '0'));
  const selectedToAccount = accounts.find(acc => acc.id === parseInt(form.watch('toAccountId') || '0'));
  const selectedPayee = payees.find(p => p.id === parseInt(form.watch('payeeId') || '0'));

  const commonAmounts = ['25', '50', '100', '200', '500'];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
          <Zap className="h-4 w-4 mr-2" />
          Quick Transfer
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Send className="h-5 w-5" />
            <span>Quick Transfer</span>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Step Indicator */}
          <div className="flex items-center justify-center space-x-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
              step === 'amount' ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-600'
            }`}>
              1
            </div>
            <div className="w-8 h-1 bg-gray-200">
              <div className={`h-full bg-blue-600 transition-all duration-300 ${
                ['recipient', 'confirm'].includes(step) ? 'w-full' : 'w-0'
              }`} />
            </div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
              ['recipient', 'confirm'].includes(step) ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              2
            </div>
            <div className="w-8 h-1 bg-gray-200">
              <div className={`h-full bg-blue-600 transition-all duration-300 ${
                step === 'confirm' ? 'w-full' : 'w-0'
              }`} />
            </div>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
              step === 'confirm' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              3
            </div>
          </div>

          {/* Step 1: Amount */}
          {step === 'amount' && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="fromAccount">From Account</Label>
                <Select onValueChange={(value) => form.setValue('fromAccountId', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select account" />
                  </SelectTrigger>
                  <SelectContent>
                    {accounts.map((account) => (
                      <SelectItem key={account.id} value={account.id.toString()}>
                        {account.accountName} - {formatCurrency(account.balance)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="amount">Amount</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    className="pl-10 text-lg font-semibold"
                    {...form.register('amount')}
                  />
                </div>
                <div className="grid grid-cols-5 gap-2 mt-2">
                  {commonAmounts.map((amount) => (
                    <Button
                      key={amount}
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => form.setValue('amount', amount)}
                      className="text-xs"
                    >
                      ${amount}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Recipient */}
          {step === 'recipient' && (
            <div className="space-y-4">
              <div>
                <Label>Transfer To</Label>
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <Button
                    type="button"
                    variant={form.watch('transferType') === 'account' ? 'default' : 'outline'}
                    onClick={() => form.setValue('transferType', 'account')}
                    className="h-12"
                  >
                    My Accounts
                  </Button>
                  <Button
                    type="button"
                    variant={form.watch('transferType') === 'payee' ? 'default' : 'outline'}
                    onClick={() => form.setValue('transferType', 'payee')}
                    className="h-12"
                  >
                    Saved Payees
                  </Button>
                </div>
              </div>

              {form.watch('transferType') === 'account' && (
                <div>
                  <Label htmlFor="toAccount">To Account</Label>
                  <Select onValueChange={(value) => form.setValue('toAccountId', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select destination account" />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts
                        .filter(acc => acc.id !== parseInt(form.watch('fromAccountId') || '0'))
                        .map((account) => (
                        <SelectItem key={account.id} value={account.id.toString()}>
                          {account.accountName} - {formatCurrency(account.balance)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {form.watch('transferType') === 'payee' && (
                <div>
                  <Label htmlFor="payee">Select Payee</Label>
                  <Select onValueChange={(value) => form.setValue('payeeId', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select payee" />
                    </SelectTrigger>
                    <SelectContent>
                      {payees.map((payee) => (
                        <SelectItem key={payee.id} value={payee.id.toString()}>
                          {payee.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div>
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="What's this transfer for?"
                  {...form.register('description')}
                />
              </div>
            </div>
          )}

          {/* Step 3: Confirmation */}
          {step === 'confirm' && (
            <div className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Transfer Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">From</span>
                    <span className="font-medium">{selectedFromAccount?.accountName}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">To</span>
                    <span className="font-medium">
                      {form.watch('transferType') === 'account' 
                        ? selectedToAccount?.accountName 
                        : selectedPayee?.name}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Amount</span>
                    <span className="text-xl font-bold text-green-600">
                      {formatCurrency(form.watch('amount'))}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Description</span>
                    <span className="font-medium">{form.watch('description')}</span>
                  </div>
                </CardContent>
              </Card>

              <div className="bg-blue-50 p-3 rounded-lg">
                <div className="flex items-center space-x-2 text-blue-700">
                  <Clock className="h-4 w-4" />
                  <span className="text-sm font-medium">Instant Transfer</span>
                </div>
                <p className="text-xs text-blue-600 mt-1">
                  This transfer will be processed immediately.
                </p>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex space-x-3">
            {step !== 'amount' && (
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setStep(step === 'confirm' ? 'recipient' : 'amount')}
              >
                Back
              </Button>
            )}
            <Button
              type="submit"
              className="flex-1"
              disabled={transferMutation.isPending}
            >
              {transferMutation.isPending ? (
                "Processing..."
              ) : step === 'confirm' ? (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Confirm Transfer
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}