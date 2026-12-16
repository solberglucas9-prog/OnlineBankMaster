import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Navigation } from "@/components/layout/navigation";
import { MobileBottomNav } from "@/components/mobile/mobile-bottom-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { CreditCard, Plus, Lock, Unlock, Eye, EyeOff, Settings, AlertTriangle, CheckCircle, Clock, X } from "lucide-react";
import { formatCurrency } from "@/lib/auth";

import type { Account } from "@shared/schema";
import { TransferModal } from "@/components/modals/transfer-modal";
import { BillPaymentModal } from "@/components/modals/bill-payment-modal";

const cardOrderSchema = z.object({
  accountId: z.string().min(1, "Please select an account"),
  cardType: z.enum(["debit", "credit"]),
  deliveryAddress: z.string().min(1, "Delivery address is required"),
  expeditedShipping: z.boolean().default(false),
});

type CardOrderForm = z.infer<typeof cardOrderSchema>;

interface DebitCard {
  id: number;
  accountId: number;
  cardNumber: string;
  cardholderName: string;
  expiryDate: string;
  status: "active" | "blocked" | "pending" | "expired";
  cardType: "debit" | "credit";
  isLocked: boolean;
  dailyLimit: number;
  monthlyLimit: number;
  createdAt: string;
  account?: Account;
}

export default function Cards() {
  const [showCardNumbers, setShowCardNumbers] = useState(false);
  const [selectedCard, setSelectedCard] = useState<DebitCard | null>(null);
  const [isOrderDialogOpen, setIsOrderDialogOpen] = useState(false);
  const [isControlsDialogOpen, setIsControlsDialogOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isBillPayModalOpen, setIsBillPayModalOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: accounts = [] } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  // The cardholder is the owner of the signed-in user's accounts.
  // (useAuth may return the {user} envelope or the user object directly
  // depending on whether the cache was primed by the login mutation.)
  const { user } = useAuth();
  const accountOwner: any = (user as any)?.user ?? user;
  const cardholderName: string =
    [accountOwner?.firstName, accountOwner?.lastName].filter(Boolean).join(" ").trim() ||
    accountOwner?.username ||
    "Cardholder";

  // Demo card records linked to the signed-in user's real accounts.
  // In a full deployment these would come from a /api/cards endpoint;
  // the cardholder name and linked account always come from the owner.
  const checkingAccount =
    accounts.find(acc => acc.accountType === "checking") ?? accounts[0];
  const savingsAccount =
    accounts.find(acc => acc.accountType === "savings") ?? accounts[1];
  const cards: DebitCard[] = [
    {
      id: 1,
      accountId: checkingAccount?.id ?? 0,
      cardNumber: "4532 1234 5678 9012",
      cardholderName,
      expiryDate: "12/26",
      status: "active",
      cardType: "debit",
      isLocked: false,
      dailyLimit: 1000,
      monthlyLimit: 5000,
      createdAt: "2024-01-15",
      account: checkingAccount,
    },
    {
      id: 2,
      accountId: savingsAccount?.id ?? 0,
      cardNumber: "5412 3456 7890 1234",
      cardholderName,
      expiryDate: "08/27",
      status: "blocked",
      cardType: "debit",
      isLocked: true,
      dailyLimit: 500,
      monthlyLimit: 2500,
      createdAt: "2023-08-20",
      account: savingsAccount,
    },
  ];

  const form = useForm<CardOrderForm>({
    resolver: zodResolver(cardOrderSchema) as any,
    defaultValues: {
      cardType: "debit",
      expeditedShipping: false,
    },
  });

  const orderCardMutation = useMutation({
    mutationFn: (data: CardOrderForm) => {
      // In real app, this would be an API call
      return Promise.resolve({
        id: Date.now(),
        ...data,
        status: "pending",
        estimatedDelivery: "5-7 business days"
      });
    },
    onSuccess: () => {
      toast({
        title: "Card Ordered Successfully",
        description: "Your new debit card will arrive in 5-7 business days.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/cards"] });
      form.reset();
      setIsOrderDialogOpen(false);
    },
    onError: () => {
      toast({
        title: "Order Failed",
        description: "Failed to order your card. Please try again.",
        variant: "destructive",
      });
    },
  });

  const toggleCardLockMutation = useMutation({
    mutationFn: (cardId: number) => {
      // In real app, this would be an API call
      return Promise.resolve({ success: true });
    },
    onSuccess: () => {
      toast({
        title: "Card Status Updated",
        description: "Your card lock status has been updated.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/cards"] });
    },
  });

  const formatCardNumber = (cardNumber: string, show: boolean) => {
    if (show) return cardNumber;
    return cardNumber.replace(/\d(?=\d{4})/g, "*");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "blocked": return "bg-red-100 text-red-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "expired": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active": return <CheckCircle className="h-4 w-4" />;
      case "blocked": return <Lock className="h-4 w-4" />;
      case "pending": return <Clock className="h-4 w-4" />;
      case "expired": return <X className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const onSubmit = (data: CardOrderForm) => {
    orderCardMutation.mutate(data);
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
        {/* Professional Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5"></div>
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-400/10 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl"></div>
        
        <Navigation />
      <MobileBottomNav />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20 md:pb-8">
        <div className="mb-12">
          <div className="text-center space-y-4">
            <h1 className="text-5xl font-black bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
              Card Management
            </h1>
            <p className="text-xl text-slate-600 font-medium max-w-2xl mx-auto">
              Professional card controls and secure banking solutions
            </p>
            <div className="flex items-center justify-center space-x-2">
              <div className="w-8 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"></div>
              <span className="text-sm font-bold text-slate-500 tracking-[0.2em]">
                SECURE BANKING
              </span>
              <div className="w-8 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"></div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-between mb-8">
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl shadow-blue-500/10 border-0 p-6 flex items-center space-x-4">
                <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCardNumbers(!showCardNumbers)}
              className="bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 border-0 rounded-xl shadow-md"
            >
              {showCardNumbers ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
              {showCardNumbers ? "Hide" : "Show"} Numbers
            </Button>
          </div>
          <Dialog open={isOrderDialogOpen} onOpenChange={setIsOrderDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl rounded-xl">
                  <Plus className="h-4 w-4 mr-2" />
                  Order New Card
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Order New Debit Card</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="accountId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Select Account</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Choose account for new card" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {accounts.map((account) => (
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
                      name="cardType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Card Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="debit">Debit Card</SelectItem>
                              <SelectItem value="credit">Credit Card</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="deliveryAddress"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Delivery Address</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Enter your delivery address"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="expeditedShipping"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                          <div className="space-y-0.5">
                            <FormLabel>Expedited Shipping</FormLabel>
                            <div className="text-sm text-gray-500">
                              Get your card in 2-3 business days (+$15)
                            </div>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <div className="flex space-x-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        className="flex-1"
                        onClick={() => setIsOrderDialogOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        className="flex-1"
                        disabled={orderCardMutation.isPending}
                      >
                        {orderCardMutation.isPending ? "Ordering..." : "Order Card"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {cards.map((card) => (
            <Card key={card.id} className="relative overflow-hidden">
              <div className={`h-2 w-full ${
                card.status === 'active' ? 'bg-green-500' : 
                card.status === 'blocked' ? 'bg-red-500' : 
                card.status === 'pending' ? 'bg-yellow-500' : 'bg-gray-500'
              }`} />
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <CreditCard className="h-5 w-5 text-blue-600" />
                    <CardTitle className="text-lg">{card.cardType.toUpperCase()} Card</CardTitle>
                  </div>
                  <Badge className={getStatusColor(card.status)}>
                    {getStatusIcon(card.status)}
                    <span className="ml-1 capitalize">{card.status}</span>
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-4 text-white">
                  <div className="mb-3">
                    <p className="text-sm opacity-80">Card Number</p>
                    <p className="text-lg font-mono tracking-wider">
                      {formatCardNumber(card.cardNumber, showCardNumbers)}
                    </p>
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs opacity-80">Cardholder</p>
                      <p className="text-sm font-medium">{card.cardholderName}</p>
                    </div>
                    <div>
                      <p className="text-xs opacity-80">Expires</p>
                      <p className="text-sm font-medium">{card.expiryDate}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Daily Limit:</span>
                    <span className="font-medium">{formatCurrency(card.dailyLimit)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Monthly Limit:</span>
                    <span className="font-medium">{formatCurrency(card.monthlyLimit)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Account:</span>
                    <span className="font-medium">{card.account?.accountName || 'N/A'}</span>
                  </div>
                </div>

                <div className="flex space-x-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setSelectedCard(card);
                      setIsControlsDialogOpen(true);
                    }}
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Manage
                  </Button>
                  <Button
                    variant={card.isLocked ? "default" : "outline"}
                    size="sm"
                    className="flex-1"
                    onClick={() => toggleCardLockMutation.mutate(card.id)}
                    disabled={card.status !== 'active'}
                  >
                    {card.isLocked ? <Unlock className="h-4 w-4 mr-2" /> : <Lock className="h-4 w-4 mr-2" />}
                    {card.isLocked ? "Unlock" : "Lock"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {cards.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Cards Found</h3>
              <p className="text-gray-500 mb-4">
                You don't have any debit cards yet. Order your first card to get started.
              </p>
              <Button onClick={() => setIsOrderDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Order Your First Card
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Card Controls Dialog */}
        <Dialog open={isControlsDialogOpen} onOpenChange={setIsControlsDialogOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Card Controls</DialogTitle>
            </DialogHeader>
            {selectedCard && (
              <Tabs defaultValue="limits" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="limits">Limits</TabsTrigger>
                  <TabsTrigger value="security">Security</TabsTrigger>
                  <TabsTrigger value="notifications">Alerts</TabsTrigger>
                </TabsList>
                
                <TabsContent value="limits" className="space-y-4">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="dailyLimit">Daily Spending Limit</Label>
                      <Input
                        id="dailyLimit"
                        type="number"
                        defaultValue={selectedCard.dailyLimit}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="monthlyLimit">Monthly Spending Limit</Label>
                      <Input
                        id="monthlyLimit"
                        type="number"
                        defaultValue={selectedCard.monthlyLimit}
                        className="mt-1"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="atmWithdrawals">ATM Withdrawals</Label>
                      <Switch id="atmWithdrawals" defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="onlinePurchases">Online Purchases</Label>
                      <Switch id="onlinePurchases" defaultChecked />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="security" className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Contactless Payments</Label>
                        <p className="text-sm text-gray-500">Tap to pay functionality</p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>International Transactions</Label>
                        <p className="text-sm text-gray-500">Use card outside your country</p>
                      </div>
                      <Switch />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Chip and PIN</Label>
                        <p className="text-sm text-gray-500">Require PIN for chip transactions</p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="notifications" className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Transaction Alerts</Label>
                        <p className="text-sm text-gray-500">Get notified for each transaction</p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Large Purchase Alerts</Label>
                        <p className="text-sm text-gray-500">Notify for purchases over $500</p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Declined Transaction Alerts</Label>
                        <p className="text-sm text-gray-500">Get alerts when card is declined</p>
                      </div>
                      <Switch defaultChecked />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            )}
            <div className="flex justify-end space-x-3 pt-4">
              <Button variant="outline" onClick={() => setIsControlsDialogOpen(false)}>
                Cancel
              </Button>
              <Button>Save Changes</Button>
            </div>
          </DialogContent>
        </Dialog>

      </div>

      {/* Additional Modals */}
      <TransferModal open={isTransferModalOpen} onOpenChange={setIsTransferModalOpen} />
      <BillPaymentModal open={isBillPayModalOpen} onOpenChange={setIsBillPayModalOpen} />
    </>
  );
}