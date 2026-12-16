
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { billPaymentSchema, type BillPaymentData } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/auth";

interface BillPaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BillPaymentModal({ open, onOpenChange }: BillPaymentModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: accounts = [] } = useQuery<any>({
    queryKey: ["/api/accounts"],
  });

  const { data: payees = [] } = useQuery<any>({
    queryKey: ["/api/payees"],
  });

  const form = useForm<BillPaymentData, any, BillPaymentData>({
    resolver: zodResolver(billPaymentSchema) as any,
    defaultValues: {
      payeeId: 0,
      fromAccountId: 0,
      amount: "",
      dueDate: new Date().toISOString().split('T')[0],
    },
  });

  const billPaymentMutation = useMutation({
    mutationFn: async (data: BillPaymentData) => {
      const response = await apiRequest("POST", "/api/bill-payments", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/bill-payments"] });
      toast({
        title: "Payment Scheduled",
        description: "Your bill payment has been scheduled successfully.",
      });
      onOpenChange(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: BillPaymentData) => {
    billPaymentMutation.mutate(data);
  };

  const fromAccountId = form.watch("fromAccountId");
  const selectedFromAccount = accounts.find((account: any) => account.id === fromAccountId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg w-full mx-4">
        <DialogHeader>
          <DialogTitle className="flex items-center text-lg font-semibold text-gray-900">
            Pay Bills
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {payees.length > 0 && (
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Saved Payees</h4>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {payees.slice(0, 3).map((payee: any) => (
                  <Card 
                    key={payee.id} 
                    className="cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => form.setValue("payeeId", payee.id)}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">{payee.name}</p>
                          <p className="text-sm text-gray-500">
                            {payee.payeeType} {payee.accountNumber && `• ${payee.accountNumber}`}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="payeeId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">Payee</FormLabel>
                    <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select payee" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {payees.map((payee: any) => (
                          <SelectItem key={payee.id} value={payee.id.toString()}>
                            {payee.name} ({payee.payeeType})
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
                name="fromAccountId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">Pay From</FormLabel>
                    <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select account" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {accounts.map((account: any) => (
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
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">Amount</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-500">$</span>
                        <Input
                          {...field}
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          className="pl-7"
                        />
                      </div>
                    </FormControl>
                    {selectedFromAccount && (
                      <p className="text-xs text-gray-500">
                        Available: {formatCurrency(selectedFromAccount.balance)}
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium text-gray-700">Payment Date</FormLabel>
                    <FormControl>
                      <Input {...field} type="date" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex space-x-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => onOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-bank-primary hover:bg-blue-700"
                  disabled={billPaymentMutation.isPending}
                >
                  {billPaymentMutation.isPending ? "Scheduling..." : "Schedule Payment"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
