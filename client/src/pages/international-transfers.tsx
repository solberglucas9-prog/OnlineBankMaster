import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Globe, ArrowRightLeft, Clock, DollarSign, CreditCard, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface ExchangeRate {
  fromCurrency: string;
  toCurrency: string;
  rate: number;
  inverseRate: number;
  lastUpdated: string;
  trend: 'up' | 'down' | 'stable';
}

interface Country {
  code: string;
  name: string;
  currency: string;
  currencySymbol: string;
  flag: string;
  transferFee: number;
  processingTime: string;
  maxAmount: number;
}

interface TransferQuote {
  id: string;
  fromAmount: number;
  toAmount: number;
  exchangeRate: number;
  transferFee: number;
  totalCost: number;
  estimatedArrival: string;
  quoteValidUntil: string;
}

const mockCountries: Country[] = [
  {
    code: "GB",
    name: "United Kingdom",
    currency: "GBP",
    currencySymbol: "£",
    flag: "🇬🇧",
    transferFee: 5.99,
    processingTime: "1-2 business days",
    maxAmount: 50000
  },
  {
    code: "EU",
    name: "European Union",
    currency: "EUR",
    currencySymbol: "€",
    flag: "🇪🇺",
    transferFee: 4.99,
    processingTime: "1-3 business days",
    maxAmount: 50000
  },
  {
    code: "CA",
    name: "Canada",
    currency: "CAD",
    currencySymbol: "C$",
    flag: "🇨🇦",
    transferFee: 6.99,
    processingTime: "2-4 business days",
    maxAmount: 25000
  },
  {
    code: "JP",
    name: "Japan",
    currency: "JPY",
    currencySymbol: "¥",
    flag: "🇯🇵",
    transferFee: 12.99,
    processingTime: "1-3 business days",
    maxAmount: 100000
  },
  {
    code: "AU",
    name: "Australia",
    currency: "AUD",
    currencySymbol: "A$",
    flag: "🇦🇺",
    transferFee: 8.99,
    processingTime: "2-5 business days",
    maxAmount: 30000
  },
  {
    code: "IN",
    name: "India",
    currency: "INR",
    currencySymbol: "₹",
    flag: "🇮🇳",
    transferFee: 3.99,
    processingTime: "1-2 business days",
    maxAmount: 15000
  }
];

const mockExchangeRates: ExchangeRate[] = [
  {
    fromCurrency: "USD",
    toCurrency: "GBP",
    rate: 0.7854,
    inverseRate: 1.2732,
    lastUpdated: "2024-07-20T12:00:00Z",
    trend: "up"
  },
  {
    fromCurrency: "USD",
    toCurrency: "EUR",
    rate: 0.9156,
    inverseRate: 1.0922,
    lastUpdated: "2024-07-20T12:00:00Z",
    trend: "down"
  },
  {
    fromCurrency: "USD", 
    toCurrency: "CAD",
    rate: 1.3654,
    inverseRate: 0.7323,
    lastUpdated: "2024-07-20T12:00:00Z",
    trend: "stable"
  },
  {
    fromCurrency: "USD",
    toCurrency: "JPY",
    rate: 158.32,
    inverseRate: 0.0063,
    lastUpdated: "2024-07-20T12:00:00Z",
    trend: "up"
  }
];

export default function InternationalTransfers() {
  const { toast } = useToast();
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [sendAmount, setSendAmount] = useState("");
  const [receiveAmount, setReceiveAmount] = useState("");
  const [recipientDetails, setRecipientDetails] = useState({
    fullName: "",
    address: "",
    bankName: "",
    accountNumber: "",
    routingNumber: "",
    swiftCode: ""
  });

  const { data: countries = mockCountries } = useQuery<Country[]>({
    queryKey: ["/api/international/countries"],
  });

  const { data: exchangeRates = mockExchangeRates } = useQuery<ExchangeRate[]>({
    queryKey: ["/api/international/rates"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const getQuoteMutation = useMutation({
    mutationFn: (data: { countryCode: string; amount: number }) =>
      apiRequest("/api/international/quote", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: (data: TransferQuote) => {
      setReceiveAmount(data.toAmount.toFixed(2));
    },
  });

  const submitTransferMutation = useMutation({
    mutationFn: (data: any) =>
      apiRequest("/api/international/transfer", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      toast({
        title: "Transfer Initiated",
        description: "Your international transfer has been submitted for approval.",
      });
      // Reset form
      setSendAmount("");
      setReceiveAmount("");
      setRecipientDetails({
        fullName: "",
        address: "",
        bankName: "",
        accountNumber: "",
        routingNumber: "",
        swiftCode: ""
      });
    },
  });

  const handleAmountChange = (amount: string) => {
    setSendAmount(amount);
    if (selectedCountry && amount) {
      const numAmount = parseFloat(amount);
      if (!isNaN(numAmount)) {
        getQuoteMutation.mutate({
          countryCode: selectedCountry.code,
          amount: numAmount
        });
      }
    }
  };

  const handleCountrySelect = (countryCode: string) => {
    const country = countries.find(c => c.code === countryCode);
    setSelectedCountry(country || null);
    if (sendAmount && country) {
      getQuoteMutation.mutate({
        countryCode: country.code,
        amount: parseFloat(sendAmount)
      });
    }
  };

  const getCurrentRate = (currency: string) => {
    return exchangeRates.find(rate => rate.toCurrency === currency);
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <span className="text-green-600">↗️</span>;
      case 'down': return <span className="text-red-600">↘️</span>;
      case 'stable': return <span className="text-gray-600">→</span>;
      default: return null;
    }
  };

  const handleSubmitTransfer = () => {
    if (!selectedCountry || !sendAmount || !recipientDetails.fullName) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    submitTransferMutation.mutate({
      countryCode: selectedCountry.code,
      sendAmount: parseFloat(sendAmount),
      receiveAmount: parseFloat(receiveAmount),
      recipientDetails,
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">International Money Transfer</h1>
        <p className="text-gray-600">One-click international transfers with currency comparison</p>
      </div>

      <Tabs defaultValue="transfer" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="transfer">Send Money</TabsTrigger>
          <TabsTrigger value="rates">Exchange Rates</TabsTrigger>
        </TabsList>

        <TabsContent value="transfer" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Transfer Form */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Globe className="h-5 w-5 mr-2" />
                    Transfer Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Country Selection */}
                  <div>
                    <Label htmlFor="country">Send money to</Label>
                    <Select onValueChange={handleCountrySelect}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select destination country" />
                      </SelectTrigger>
                      <SelectContent>
                        {countries.map((country) => (
                          <SelectItem key={country.code} value={country.code}>
                            <div className="flex items-center space-x-2">
                              <span>{country.flag}</span>
                              <span>{country.name}</span>
                              <span className="text-gray-500">({country.currency})</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Amount Input */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="send-amount">You send</Label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="send-amount"
                          type="number"
                          placeholder="0.00"
                          className="pl-10"
                          value={sendAmount}
                          onChange={(e) => handleAmountChange(e.target.value)}
                        />
                        <span className="absolute right-3 top-3 text-sm text-gray-500">USD</span>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="receive-amount">Recipient gets</Label>
                      <div className="relative">
                        <Input
                          id="receive-amount"
                          type="number"
                          placeholder="0.00"
                          value={receiveAmount}
                          readOnly
                          className="bg-gray-50"
                        />
                        <span className="absolute right-3 top-3 text-sm text-gray-500">
                          {selectedCountry?.currency || "---"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Exchange Rate Display */}
                  {selectedCountry && (
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <ArrowRightLeft className="h-4 w-4 text-blue-600" />
                          <span className="text-sm font-medium">Exchange Rate</span>
                        </div>
                        {getCurrentRate(selectedCountry.currency) && (
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-bold">
                              1 USD = {getCurrentRate(selectedCountry.currency)?.rate.toFixed(4)} {selectedCountry.currency}
                            </span>
                            {getTrendIcon(getCurrentRate(selectedCountry.currency)?.trend || 'stable')}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recipient Details */}
              {selectedCountry && (
                <Card>
                  <CardHeader>
                    <CardTitle>Recipient Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="full-name">Full Name *</Label>
                        <Input
                          id="full-name"
                          placeholder="John Doe"
                          value={recipientDetails.fullName}
                          onChange={(e) => setRecipientDetails(prev => ({ ...prev, fullName: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="bank-name">Bank Name *</Label>
                        <Input
                          id="bank-name"
                          placeholder="Bank of America"
                          value={recipientDetails.bankName}
                          onChange={(e) => setRecipientDetails(prev => ({ ...prev, bankName: e.target.value }))}
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="address">Address *</Label>
                      <Input
                        id="address"
                        placeholder="123 Main St, City, Country"
                        value={recipientDetails.address}
                        onChange={(e) => setRecipientDetails(prev => ({ ...prev, address: e.target.value }))}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="account-number">Account Number *</Label>
                        <Input
                          id="account-number"
                          placeholder="1234567890"
                          value={recipientDetails.accountNumber}
                          onChange={(e) => setRecipientDetails(prev => ({ ...prev, accountNumber: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="swift-code">SWIFT/BIC Code</Label>
                        <Input
                          id="swift-code"
                          placeholder="ABCDUS33"
                          value={recipientDetails.swiftCode}
                          onChange={(e) => setRecipientDetails(prev => ({ ...prev, swiftCode: e.target.value }))}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Transfer Summary */}
            <div>
              {selectedCountry && sendAmount && (
                <Card className="sticky top-8">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <CreditCard className="h-5 w-5 mr-2" />
                      Transfer Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Send amount</span>
                        <span className="font-semibold">${parseFloat(sendAmount || "0").toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Transfer fee</span>
                        <span className="font-semibold">${selectedCountry.transferFee}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Exchange rate</span>
                        <span className="font-semibold">
                          {getCurrentRate(selectedCountry.currency)?.rate.toFixed(4)}
                        </span>
                      </div>
                      <hr />
                      <div className="flex justify-between">
                        <span className="text-gray-600">Total cost</span>
                        <span className="font-bold text-lg">
                          ${(parseFloat(sendAmount || "0") + selectedCountry.transferFee).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Recipient gets</span>
                        <span className="font-bold text-lg text-green-600">
                          {selectedCountry.currencySymbol}{receiveAmount}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 bg-yellow-50 rounded-lg">
                      <div className="flex items-start space-x-2">
                        <Clock className="h-4 w-4 text-yellow-600 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-yellow-800">Estimated arrival</p>
                          <p className="text-sm text-yellow-700">{selectedCountry.processingTime}</p>
                        </div>
                      </div>
                    </div>

                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-start space-x-2">
                        <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5" />
                        <div>
                          <p className="text-xs text-blue-800">
                            All international transfers require admin approval for security and compliance.
                          </p>
                        </div>
                      </div>
                    </div>

                    <Button 
                      className="w-full" 
                      onClick={handleSubmitTransfer}
                      disabled={submitTransferMutation.isPending || !recipientDetails.fullName}
                    >
                      {submitTransferMutation.isPending ? "Processing..." : "Send Money"}
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="rates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Live Exchange Rates</CardTitle>
              <p className="text-sm text-gray-600">Updated every 30 seconds</p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {exchangeRates.map((rate) => {
                  const country = countries.find(c => c.currency === rate.toCurrency);
                  return (
                    <Card key={`${rate.fromCurrency}-${rate.toCurrency}`} className="border-l-4 border-blue-500">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <span>{country?.flag}</span>
                            <span className="font-semibold">{rate.fromCurrency}/{rate.toCurrency}</span>
                          </div>
                          {getTrendIcon(rate.trend)}
                        </div>
                        <div className="space-y-1">
                          <p className="text-lg font-bold">{rate.rate.toFixed(4)}</p>
                          <p className="text-xs text-gray-600">
                            Last updated: {new Date(rate.lastUpdated).toLocaleTimeString()}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}