import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { formatCurrency } from "@/lib/auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { cryptoDepositSchema, cryptoWithdrawalSchema, type CryptoDepositData, type CryptoWithdrawalData, type Account, type CryptoWallet, type CryptoTransaction } from "@shared/schema";
import { Bitcoin, TrendingUp, TrendingDown, Wallet, ArrowUpCircle, ArrowDownCircle, RefreshCw, Plus } from "lucide-react";

interface CryptoPrice {
  symbol: string;
  price: number;
  change24h: number;
  lastUpdated: string;
}

export default function Crypto() {
  const [depositModalOpen, setDepositModalOpen] = useState(false);
  const [withdrawalModalOpen, setWithdrawalModalOpen] = useState(false);
  const [createWalletModalOpen, setCreateWalletModalOpen] = useState(false);
  const [selectedCrypto, setSelectedCrypto] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch crypto prices
  const { data: cryptoPrices, isLoading: pricesLoading } = useQuery<Record<string, CryptoPrice>>({
    queryKey: ["/api/crypto/prices"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch user accounts
  const { data: accounts } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  // Fetch crypto wallets
  const { data: wallets } = useQuery<CryptoWallet[]>({
    queryKey: ["/api/crypto/wallets"],
  });

  // Fetch crypto transactions
  const { data: transactions } = useQuery<CryptoTransaction[]>({
    queryKey: ["/api/crypto/transactions"],
  });

  const depositForm = useForm<CryptoDepositData>({
    resolver: zodResolver(cryptoDepositSchema),
    defaultValues: {
      usdAmount: "",
      cryptocurrency: "BTC",
      walletAddress: "",
    },
  });

  const withdrawalForm = useForm<CryptoWithdrawalData>({
    resolver: zodResolver(cryptoWithdrawalSchema),
    defaultValues: {
      cryptoAmount: "",
      cryptocurrency: "BTC",
      toAddress: "",
      notes: "",
    },
  });

  // Create wallet mutation
  const createWalletMutation = useMutation({
    mutationFn: async (data: { cryptocurrency: string }) => {
      return await apiRequest("POST", "/api/crypto/wallets", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/crypto/wallets"] });
      setCreateWalletModalOpen(false);
      toast({
        title: "Success",
        description: "Crypto wallet created successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create wallet",
        variant: "destructive",
      });
    },
  });

  // Deposit mutation
  const depositMutation = useMutation({
    mutationFn: async (data: CryptoDepositData) => {
      return await apiRequest("POST", "/api/crypto/deposit", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/crypto/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/crypto/wallets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      setDepositModalOpen(false);
      depositForm.reset();
      toast({
        title: "Success",
        description: "Crypto deposit initiated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to process deposit",
        variant: "destructive",
      });
    },
  });

  // Withdrawal mutation
  const withdrawalMutation = useMutation({
    mutationFn: async (data: CryptoWithdrawalData) => {
      return await apiRequest("POST", "/api/crypto/withdraw", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/crypto/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/crypto/wallets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/accounts"] });
      setWithdrawalModalOpen(false);
      withdrawalForm.reset();
      toast({
        title: "Success",
        description: "Crypto withdrawal processed successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to process withdrawal",
        variant: "destructive",
      });
    },
  });

  const onDepositSubmit = (data: CryptoDepositData) => {
    depositMutation.mutate(data);
  };

  const onWithdrawalSubmit = (data: CryptoWithdrawalData) => {
    withdrawalMutation.mutate(data);
  };

  const getCryptoIcon = (symbol: string) => {
    switch (symbol) {
      case 'BTC':
        return <Bitcoin className="h-6 w-6 text-orange-500" />;
      default:
        return <Bitcoin className="h-6 w-6 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'failed':
        return <Badge className="bg-red-100 text-red-800">Failed</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Professional Background Pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5"></div>
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-400/10 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl"></div>
      
      <Navigation />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="mb-12">
          <div className="text-center space-y-4">
            <h1 className="text-5xl font-black bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
              Cryptocurrency Trading
            </h1>
            <p className="text-xl text-slate-600 font-medium max-w-2xl mx-auto">
              Professional digital asset management and secure trading
            </p>
            <div className="flex items-center justify-center space-x-2">
              <div className="w-8 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"></div>
              <span className="text-sm font-bold text-slate-500 tracking-[0.2em]">
                DIGITAL BANKING
              </span>
              <div className="w-8 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"></div>
            </div>
          </div>
        </div>

        <div className="flex justify-center mb-8">
          <div className="flex space-x-4">
          <Dialog open={createWalletModalOpen} onOpenChange={setCreateWalletModalOpen}>
            <DialogTrigger asChild>
              <Button className="h-12 px-6 text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300">
                <Plus className="h-5 w-5 mr-2" />
                Create Wallet
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Crypto Wallet</DialogTitle>
                <DialogDescription>
                  Create a new cryptocurrency wallet for deposits and withdrawals
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <Select onValueChange={setSelectedCrypto}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select cryptocurrency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BTC">Bitcoin (BTC)</SelectItem>
                    <SelectItem value="ETH">Ethereum (ETH)</SelectItem>
                    <SelectItem value="USDT">Tether (USDT)</SelectItem>
                    <SelectItem value="USDC">USD Coin (USDC)</SelectItem>
                    <SelectItem value="LTC">Litecoin (LTC)</SelectItem>
                  </SelectContent>
                </Select>
                <Button 
                  onClick={() => createWalletMutation.mutate({ cryptocurrency: selectedCrypto })}
                  disabled={!selectedCrypto || createWalletMutation.isPending}
                  className="w-full"
                >
                  {createWalletMutation.isPending ? "Creating..." : "Create Wallet"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          </div>
        </div>

        {/* Crypto Prices */}
        <Card className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl shadow-blue-500/10 border-0">
          <CardHeader className="pb-6">
            <CardTitle className="flex items-center text-2xl font-bold text-slate-900">
              <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl mr-3">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              Live Crypto Prices
            </CardTitle>
            <CardDescription className="text-lg text-slate-600 font-medium">Real-time cryptocurrency exchange rates</CardDescription>
          </CardHeader>
        <CardContent>
          {pricesLoading ? (
            <div className="flex items-center justify-center h-32">
              <RefreshCw className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {cryptoPrices && Object.entries(cryptoPrices).map(([symbol, data]) => (
                <Card key={symbol} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {getCryptoIcon(symbol)}
                      <span className="font-semibold">{symbol}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">{formatCurrency(data.price)}</div>
                      <div className={`text-sm flex items-center ${data.change24h >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {data.change24h >= 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                        {data.change24h.toFixed(2)}%
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Tabs defaultValue="wallets" className="space-y-4">
        <TabsList>
          <TabsTrigger value="wallets">Wallets</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
        </TabsList>

        <TabsContent value="wallets" className="space-y-4">
          {/* Crypto Wallets */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Wallet className="h-5 w-5 mr-2" />
                Your Crypto Wallets
              </CardTitle>
            </CardHeader>
            <CardContent>
              {wallets && wallets.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {wallets.map((wallet) => (
                    <Card key={wallet.id} className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {getCryptoIcon(wallet.cryptocurrency)}
                          <span className="font-semibold">{wallet.cryptocurrency}</span>
                        </div>
                        <Badge variant="outline">{wallet.isActive ? "Active" : "Inactive"}</Badge>
                      </div>
                      <div className="space-y-2">
                        <div>
                          <label className="text-sm text-gray-600">Balance</label>
                          <div className="font-bold">{parseFloat(wallet.balance).toFixed(8)} {wallet.cryptocurrency}</div>
                        </div>
                        <div>
                          <label className="text-sm text-gray-600">Address</label>
                          <div className="text-sm font-mono bg-gray-100 p-2 rounded break-all">
                            {wallet.walletAddress}
                          </div>
                        </div>
                        <div className="flex space-x-2 mt-4">
                          <Dialog open={depositModalOpen} onOpenChange={setDepositModalOpen}>
                            <DialogTrigger asChild>
                              <Button size="sm" className="flex-1">
                                <ArrowDownCircle className="h-4 w-4 mr-1" />
                                Deposit
                              </Button>
                            </DialogTrigger>
                          </Dialog>
                          <Dialog open={withdrawalModalOpen} onOpenChange={setWithdrawalModalOpen}>
                            <DialogTrigger asChild>
                              <Button size="sm" variant="outline" className="flex-1">
                                <ArrowUpCircle className="h-4 w-4 mr-1" />
                                Withdraw
                              </Button>
                            </DialogTrigger>
                          </Dialog>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Wallet className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No crypto wallets</h3>
                  <p className="text-gray-600 mb-4">Create your first crypto wallet to start trading</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          {/* Recent Transactions */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Crypto Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              {transactions && transactions.length > 0 ? (
                <div className="space-y-4">
                  {transactions.map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className={`p-2 rounded-full ${transaction.transactionType === 'deposit' ? 'bg-green-100' : 'bg-blue-100'}`}>
                          {transaction.transactionType === 'deposit' ? 
                            <ArrowDownCircle className="h-5 w-5 text-green-600" /> : 
                            <ArrowUpCircle className="h-5 w-5 text-blue-600" />
                          }
                        </div>
                        <div>
                          <div className="font-medium">
                            {transaction.transactionType === 'deposit' ? 'Crypto Deposit' : 'Crypto Withdrawal'}
                          </div>
                          <div className="text-sm text-gray-600">
                            {transaction.cryptocurrency} • {new Date(transaction.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">
                          {parseFloat(transaction.cryptoAmount).toFixed(8)} {transaction.cryptocurrency}
                        </div>
                        <div className="text-sm text-gray-600">
                          ≈ {formatCurrency(parseFloat(transaction.usdAmount))}
                        </div>
                        {getStatusBadge(transaction.status)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <ArrowUpCircle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions yet</h3>
                  <p className="text-gray-600">Your crypto transactions will appear here</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Deposit Modal */}
      <Dialog open={depositModalOpen} onOpenChange={setDepositModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Crypto Deposit</DialogTitle>
            <DialogDescription>
              Deposit cryptocurrency to your bank account
            </DialogDescription>
          </DialogHeader>
          <Form {...depositForm}>
            <form onSubmit={depositForm.handleSubmit(onDepositSubmit)} className="space-y-4">
              <FormField
                control={depositForm.control}
                name="bankAccountId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bank Account</FormLabel>
                    <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select account" />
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
                control={depositForm.control}
                name="cryptocurrency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cryptocurrency</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select cryptocurrency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="BTC">Bitcoin (BTC)</SelectItem>
                        <SelectItem value="ETH">Ethereum (ETH)</SelectItem>
                        <SelectItem value="USDT">Tether (USDT)</SelectItem>
                        <SelectItem value="USDC">USD Coin (USDC)</SelectItem>
                        <SelectItem value="LTC">Litecoin (LTC)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={depositForm.control}
                name="usdAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>USD Amount</FormLabel>
                    <FormControl>
                      <Input placeholder="0.00" {...field} />
                    </FormControl>
                    <FormDescription>
                      Amount in USD to convert to cryptocurrency
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={depositForm.control}
                name="walletAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Wallet Address</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your external wallet address" {...field} />
                    </FormControl>
                    <FormDescription>
                      External wallet address to send cryptocurrency from
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setDepositModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={depositMutation.isPending}>
                  {depositMutation.isPending ? "Processing..." : "Initiate Deposit"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Withdrawal Modal */}
      <Dialog open={withdrawalModalOpen} onOpenChange={setWithdrawalModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Crypto Withdrawal</DialogTitle>
            <DialogDescription>
              Withdraw cryptocurrency to an external wallet
            </DialogDescription>
          </DialogHeader>
          <Form {...withdrawalForm}>
            <form onSubmit={withdrawalForm.handleSubmit(onWithdrawalSubmit)} className="space-y-4">
              <FormField
                control={withdrawalForm.control}
                name="bankAccountId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bank Account</FormLabel>
                    <Select onValueChange={(value) => field.onChange(parseInt(value))}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select account" />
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
                control={withdrawalForm.control}
                name="cryptocurrency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cryptocurrency</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select cryptocurrency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="BTC">Bitcoin (BTC)</SelectItem>
                        <SelectItem value="ETH">Ethereum (ETH)</SelectItem>
                        <SelectItem value="USDT">Tether (USDT)</SelectItem>
                        <SelectItem value="USDC">USD Coin (USDC)</SelectItem>
                        <SelectItem value="LTC">Litecoin (LTC)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={withdrawalForm.control}
                name="cryptoAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Crypto Amount</FormLabel>
                    <FormControl>
                      <Input placeholder="0.00000000" {...field} />
                    </FormControl>
                    <FormDescription>
                      Amount of cryptocurrency to withdraw
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={withdrawalForm.control}
                name="toAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Destination Address</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter destination wallet address" {...field} />
                    </FormControl>
                    <FormDescription>
                      External wallet address to receive cryptocurrency
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={withdrawalForm.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Additional notes" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setWithdrawalModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={withdrawalMutation.isPending}>
                  {withdrawalMutation.isPending ? "Processing..." : "Process Withdrawal"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
      </div>
    </div>
  );
}