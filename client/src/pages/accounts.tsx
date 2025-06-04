import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Navigation } from "@/components/layout/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PiggyBank, Wallet, Eye, MoreHorizontal, CreditCard, Calendar, DollarSign, Bitcoin } from "lucide-react";
import { formatCurrency, formatAccountNumber } from "@/lib/auth";
import type { Account, CryptoWallet } from "@shared/schema";

export default function Accounts() {
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showManageModal, setShowManageModal] = useState(false);
  const [, setLocation] = useLocation();

  const { data: accounts = [] } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const { data: cryptoWallets = [] } = useQuery<CryptoWallet[]>({
    queryKey: ["/api/crypto/wallets"],
  });

  const handleViewDetails = (account: Account) => {
    setSelectedAccount(account);
    setShowDetailsModal(true);
  };

  const handleManage = (account: Account) => {
    setSelectedAccount(account);
    setShowManageModal(true);
  };

  const handleTransfer = () => {
    setShowDetailsModal(false);
    setShowManageModal(false);
    setLocation('/transfers');
  };

  const handleStatements = () => {
    setShowDetailsModal(false);
    setShowManageModal(false);
    setLocation('/statements');
  };

  const handleCards = () => {
    setShowDetailsModal(false);
    setShowManageModal(false);
    setLocation('/cards');
  };

  const getAccountIcon = (type: string) => {
    return type === 'savings' ? Wallet : PiggyBank;
  };

  const getAccountColor = (type: string) => {
    return type === 'savings' ? 'bg-bank-success' : 'bg-bank-primary';
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Accounts</h1>
          <p className="text-gray-600 mt-2">Manage and view all your banking accounts</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {accounts.map((account) => {
            const IconComponent = getAccountIcon(account.accountType);
            const colorClass = getAccountColor(account.accountType);

            return (
              <Card key={account.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 ${colorClass} rounded-full flex items-center justify-center`}>
                      <IconComponent className="text-white h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-sm font-medium">
                        {account.accountName}
                      </CardTitle>
                      <p className="text-xs text-gray-500">
                        {formatAccountNumber(account.accountNumber)}
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-2xl font-bold">
                        {formatCurrency(account.balance)}
                      </p>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">
                        Available Balance
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Account Type</p>
                        <p className="font-medium capitalize">{account.accountType}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Status</p>
                        <p className={`font-medium ${account.isActive ? 'text-green-600' : 'text-red-600'}`}>
                          {account.isActive ? 'Active' : 'Inactive'}
                        </p>
                      </div>
                    </div>

                    <div className="flex space-x-2 pt-4">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handleViewDetails(account)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                      <Button 
                        size="sm" 
                        className="flex-1 bg-bank-primary hover:bg-blue-700"
                        onClick={() => handleManage(account)}
                      >
                        Manage
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          {/* Crypto Wallets */}
          {cryptoWallets.map((wallet) => {
            const getCryptoIcon = (crypto: string) => {
              switch (crypto.toUpperCase()) {
                case 'BTC':
                  return Bitcoin;
                case 'ETH':
                  return Bitcoin; // Using Bitcoin icon as placeholder for all crypto
                case 'USDT':
                case 'USDC':
                  return DollarSign;
                default:
                  return Bitcoin;
              }
            };

            const IconComponent = getCryptoIcon(wallet.cryptocurrency);

            return (
              <Card key={`crypto-${wallet.id}`} className="hover:shadow-lg transition-shadow border-orange-200">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                      <IconComponent className="text-white h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-sm font-medium">
                        {wallet.cryptocurrency} Wallet
                      </CardTitle>
                      <p className="text-xs text-gray-500">
                        {wallet.walletAddress.slice(0, 6)}...{wallet.walletAddress.slice(-4)}
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <p className="text-2xl font-bold">
                        {parseFloat(wallet.balance).toFixed(8)} {wallet.cryptocurrency}
                      </p>
                      <p className="text-xs text-gray-500 uppercase tracking-wide">
                        Available Balance
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Type</p>
                        <p className="font-medium">Crypto Wallet</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Status</p>
                        <p className={`font-medium ${wallet.isActive ? 'text-green-600' : 'text-red-600'}`}>
                          {wallet.isActive ? 'Active' : 'Inactive'}
                        </p>
                      </div>
                    </div>

                    <div className="flex space-x-2 pt-4">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => setLocation('/crypto')}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                      <Button 
                        size="sm" 
                        className="flex-1 bg-orange-500 hover:bg-orange-600"
                        onClick={() => setLocation('/crypto')}
                      >
                        Manage
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {accounts.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <PiggyBank className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Accounts Found</h3>
              <p className="text-gray-500 mb-4">
                You don't have any accounts set up yet.
              </p>
              <Button className="bg-bank-primary hover:bg-blue-700">
                Open New Account
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Account Details Modal */}
      <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Account Details</DialogTitle>
          </DialogHeader>
          {selectedAccount && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Account Information</h3>
                  <div className="space-y-2">
                    <div>
                      <span className="text-sm text-gray-500">Account Name:</span>
                      <p className="font-medium">{selectedAccount.accountName}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Account Number:</span>
                      <p className="font-medium">{formatAccountNumber(selectedAccount.accountNumber)}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Account Type:</span>
                      <p className="font-medium capitalize">{selectedAccount.accountType}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Status:</span>
                      <p className={`font-medium ${selectedAccount.isActive ? 'text-green-600' : 'text-red-600'}`}>
                        {selectedAccount.isActive ? 'Active' : 'Inactive'}
                      </p>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Balance Information</h3>
                  <div className="space-y-2">
                    <div>
                      <span className="text-sm text-gray-500">Available Balance:</span>
                      <p className="text-2xl font-bold text-green-600">{formatCurrency(selectedAccount.balance)}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">Account Created:</span>
                      <p className="font-medium">
                        {selectedAccount.createdAt && typeof selectedAccount.createdAt === 'string' ? 
                          new Date(selectedAccount.createdAt).toLocaleDateString() : 'N/A'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-3 gap-4">
                  <Button 
                    variant="outline" 
                    className="flex items-center justify-center space-x-2"
                    onClick={handleTransfer}
                  >
                    <DollarSign className="h-4 w-4" />
                    <span>Transfer</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex items-center justify-center space-x-2"
                    onClick={handleStatements}
                  >
                    <Calendar className="h-4 w-4" />
                    <span>Statements</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex items-center justify-center space-x-2"
                    onClick={handleCards}
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>Cards</span>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Account Management Modal */}
      <Dialog open={showManageModal} onOpenChange={setShowManageModal}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Manage Account</DialogTitle>
          </DialogHeader>
          {selectedAccount && (
            <div className="space-y-4">
              <div className="text-center">
                <h3 className="text-lg font-semibold">{selectedAccount.accountName}</h3>
                <p className="text-gray-500">{formatAccountNumber(selectedAccount.accountNumber)}</p>
                <p className="text-2xl font-bold text-green-600 mt-2">{formatCurrency(selectedAccount.balance)}</p>
              </div>

              <div className="space-y-3">
                <Button 
                  className="w-full" 
                  variant="outline"
                  onClick={handleTransfer}
                >
                  <DollarSign className="h-4 w-4 mr-2" />
                  Make a Transfer
                </Button>
                <Button 
                  className="w-full" 
                  variant="outline"
                  onClick={handleStatements}
                >
                  <Calendar className="h-4 w-4 mr-2" />
                  View Statements
                </Button>
                <Button 
                  className="w-full" 
                  variant="outline"
                  onClick={handleCards}
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Request Debit Card
                </Button>
                <Button 
                  className="w-full" 
                  variant="outline"
                  onClick={() => alert('Account settings coming soon!')}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Account Settings
                </Button>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm text-gray-500 text-center">
                  Need help? Contact customer support at 1-800-BANK-HELP
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
