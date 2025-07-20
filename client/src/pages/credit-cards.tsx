import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CreditCard, Lock, Unlock, Eye, EyeOff, Settings, TrendingUp, DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function CreditCardsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCard, setSelectedCard] = useState<any>(null);
  const [showCardNumbers, setShowCardNumbers] = useState<{ [key: number]: boolean }>({});

  // Fetch user credit cards
  const { data: creditCards, isLoading } = useQuery({
    queryKey: ["/api/credit-cards"],
    enabled: !!user,
  });

  // Fetch credit card transactions
  const { data: transactions } = useQuery({
    queryKey: ["/api/credit-cards", selectedCard?.id, "transactions"],
    enabled: !!user && !!selectedCard,
  });

  // Toggle card lock
  const toggleLockMutation = useMutation({
    mutationFn: async (data: { cardId: number; locked: boolean }) => {
      return await apiRequest(`/api/credit-cards/${data.cardId}/lock`, {
        method: "PATCH",
        body: JSON.stringify({ isLocked: data.locked }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/credit-cards"] });
      toast({ title: "Card lock status updated" });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({ title: "Failed to update card status", variant: "destructive" });
    },
  });

  // Request new credit card
  const requestCardMutation = useMutation({
    mutationFn: async (data: { cardType: string; creditLimit: string }) => {
      return await apiRequest("/api/credit-cards/request", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/credit-cards"] });
      toast({ title: "Credit card request submitted" });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({ title: "Failed to submit card request", variant: "destructive" });
    },
  });

  const maskCardNumber = (cardNumber: string) => {
    return `**** **** **** ${cardNumber.slice(-4)}`;
  };

  const getCardBrand = (cardType: string) => {
    switch (cardType.toLowerCase()) {
      case 'visa':
        return { name: 'Visa', color: 'bg-blue-600' };
      case 'mastercard':
        return { name: 'Mastercard', color: 'bg-red-600' };
      case 'amex':
        return { name: 'American Express', color: 'bg-green-600' };
      default:
        return { name: cardType, color: 'bg-gray-600' };
    }
  };

  const getUtilizationColor = (utilization: number) => {
    if (utilization > 80) return 'text-red-600';
    if (utilization > 50) return 'text-yellow-600';
    return 'text-green-600';
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CreditCard className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold">Credit Cards</h1>
              <p className="text-muted-foreground">Manage your credit cards and track spending</p>
            </div>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button>Request New Card</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Request Credit Card</DialogTitle>
                <DialogDescription>
                  Apply for a new credit card with competitive rates
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Card Type</label>
                  <select className="w-full mt-1 p-2 border rounded">
                    <option value="visa">Visa Classic</option>
                    <option value="visa">Visa Gold</option>
                    <option value="mastercard">Mastercard Standard</option>
                    <option value="mastercard">Mastercard Premium</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Requested Credit Limit</label>
                  <Input placeholder="5000" />
                </div>
                <Button 
                  className="w-full"
                  onClick={() => {
                    requestCardMutation.mutate({ cardType: "visa", creditLimit: "5000" });
                  }}
                >
                  Submit Request
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="cards" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="cards">My Cards</TabsTrigger>
            <TabsTrigger value="transactions">Transactions</TabsTrigger>
            <TabsTrigger value="rewards">Rewards</TabsTrigger>
          </TabsList>

          <TabsContent value="cards" className="space-y-4">
            {creditCards && creditCards.length > 0 ? (
              <div className="grid gap-6">
                {creditCards.map((card: any) => {
                  const brand = getCardBrand(card.cardType);
                  const utilization = (parseFloat(card.currentBalance) / parseFloat(card.creditLimit)) * 100;
                  const showNumber = showCardNumbers[card.id] || false;

                  return (
                    <Card key={card.id} className="overflow-hidden">
                      <div className={`h-2 ${brand.color}`} />
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          <span className="flex items-center gap-2">
                            <CreditCard className="h-5 w-5" />
                            {brand.name} Card
                          </span>
                          <div className="flex items-center gap-2">
                            {card.isLocked ? (
                              <Badge variant="destructive" className="flex items-center gap-1">
                                <Lock className="h-3 w-3" />
                                Locked
                              </Badge>
                            ) : (
                              <Badge variant="default" className="flex items-center gap-1">
                                <Unlock className="h-3 w-3" />
                                Active
                              </Badge>
                            )}
                          </div>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Card Visual */}
                        <div className={`relative ${brand.color} text-white p-6 rounded-xl`}>
                          <div className="flex justify-between items-start mb-8">
                            <div className="text-lg font-semibold">{brand.name}</div>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-white hover:bg-white/20"
                              onClick={() => {
                                setShowCardNumbers(prev => ({
                                  ...prev,
                                  [card.id]: !prev[card.id]
                                }));
                              }}
                            >
                              {showNumber ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                          </div>
                          <div className="text-xl font-mono tracking-wider mb-4">
                            {showNumber ? card.cardNumber : maskCardNumber(card.cardNumber)}
                          </div>
                          <div className="flex justify-between">
                            <div>
                              <div className="text-xs opacity-70">VALID THRU</div>
                              <div className="text-sm font-medium">
                                {new Date(card.expiryDate).toLocaleDateString('en-US', { month: '2-digit', year: '2-digit' })}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-xs opacity-70">CARDHOLDER</div>
                              <div className="text-sm font-medium">{user?.firstName} {user?.lastName}</div>
                            </div>
                          </div>
                        </div>

                        {/* Card Details */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Credit Limit</p>
                            <p className="text-lg font-semibold">${parseFloat(card.creditLimit).toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Available Credit</p>
                            <p className="text-lg font-semibold">${parseFloat(card.availableCredit).toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Current Balance</p>
                            <p className="text-lg font-semibold">${parseFloat(card.currentBalance).toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Interest Rate</p>
                            <p className="text-lg font-semibold">{parseFloat(card.interestRate).toFixed(2)}%</p>
                          </div>
                        </div>

                        {/* Utilization */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Credit Utilization</span>
                            <span className={getUtilizationColor(utilization)}>
                              {utilization.toFixed(1)}%
                            </span>
                          </div>
                          <Progress value={utilization} className="h-2" />
                        </div>

                        {/* Card Controls */}
                        <div className="flex items-center justify-between pt-4 border-t">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                              <span className="text-sm">Lock Card</span>
                              <Switch
                                checked={card.isLocked}
                                onCheckedChange={(checked) => {
                                  toggleLockMutation.mutate({ cardId: card.id, locked: checked });
                                }}
                              />
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                              <Settings className="h-4 w-4 mr-1" />
                              Settings
                            </Button>
                            <Button 
                              size="sm"
                              onClick={() => setSelectedCard(card)}
                            >
                              View Transactions
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Credit Cards</h3>
                  <p className="text-muted-foreground mb-4">Apply for your first credit card to start building credit</p>
                  <Button>Request Credit Card</Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="transactions" className="space-y-4">
            {selectedCard ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">
                    Transactions for {getCardBrand(selectedCard.cardType).name} ****{selectedCard.cardNumber.slice(-4)}
                  </h3>
                  <Button variant="outline" onClick={() => setSelectedCard(null)}>
                    View All Cards
                  </Button>
                </div>

                {transactions && transactions.length > 0 ? (
                  <div className="space-y-3">
                    {transactions.map((transaction: any) => (
                      <Card key={transaction.id}>
                        <CardContent className="flex items-center justify-between p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                              <DollarSign className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">{transaction.merchant}</p>
                              <p className="text-sm text-muted-foreground">
                                {transaction.category} • {new Date(transaction.transactionDate).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-lg">-${parseFloat(transaction.amount).toFixed(2)}</p>
                            <Badge variant="outline">{transaction.status}</Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card>
                    <CardContent className="text-center py-8">
                      <p className="text-muted-foreground">No transactions found for this card</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-muted-foreground">Select a credit card to view transactions</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="rewards" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Rewards Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-primary">1,250</p>
                    <p className="text-sm text-muted-foreground">Points Earned</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-green-600">$25.00</p>
                    <p className="text-sm text-muted-foreground">Cashback Available</p>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">Gold</p>
                    <p className="text-sm text-muted-foreground">Member Status</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Redeem Rewards</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Cashback</h4>
                    <p className="text-sm text-muted-foreground mb-3">Redeem points for statement credit</p>
                    <Button size="sm">Redeem $25.00</Button>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <h4 className="font-semibold mb-2">Gift Cards</h4>
                    <p className="text-sm text-muted-foreground mb-3">Exchange points for gift cards</p>
                    <Button size="sm" variant="outline">Browse Options</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}