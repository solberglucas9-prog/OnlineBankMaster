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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Professional Background Pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-purple-600/5 to-pink-600/5"></div>
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-400/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-400/10 rounded-full translate-x-1/2 translate-y-1/2 blur-3xl"></div>
      
      <Navigation />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-12">
          <div className="text-center space-y-4">
            <h1 className="text-5xl font-black bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
              Account Portfolio
            </h1>
            <p className="text-xl text-slate-600 font-medium max-w-2xl mx-auto">
              Professional account management with comprehensive banking solutions
            </p>
            <div className="flex items-center justify-center space-x-2">
              <div className="w-8 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"></div>
              <span className="text-sm font-bold text-slate-500 tracking-[0.2em]">
                EXECUTIVE BANKING
              </span>
              <div className="w-8 h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full"></div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {accounts.map((account) => {
            const IconComponent = getAccountIcon(account.accountType);
            const colorClass = getAccountColor(account.accountType);

            return (
              <Card key={account.id} className="group hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300 hover:scale-105 border-0 bg-white/80 backdrop-blur-xl overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-transparent to-purple-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2">
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <div className={`w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25 group-hover:shadow-xl group-hover:shadow-blue-500/30 transition-all duration-300`}>
                        <IconComponent className="text-white h-6 w-6" />
                      </div>
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-br from-green-400 to-green-500 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-500 delay-100"></div>
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                        {account.accountName}
                      </CardTitle>
                      <p className="text-sm text-slate-500 font-medium">
                        {formatAccountNumber(account.accountNumber)}
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="hover:bg-blue-50 rounded-xl">
                    <MoreHorizontal className="h-4 w-4 text-slate-600" />
                  </Button>
                </CardHeader>
                <CardContent className="relative">
                  <div className="space-y-6">
                    <div className="text-center">
                      <p className="text-3xl font-black bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                        {formatCurrency(account.balance)}
                      </p>
                      <p className="text-sm font-bold text-slate-500 uppercase tracking-[0.15em]">
                        Available Balance
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-6 text-sm">
                      <div className="text-center">
                        <p className="text-slate-500 font-medium mb-1">Type</p>
                        <p className="font-bold text-slate-800 capitalize">{account.accountType}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-slate-500 font-medium mb-1">Status</p>
                        <div className="flex items-center justify-center">
                          <div className={`w-2 h-2 rounded-full mr-2 ${account.isActive ? 'bg-green-500' : 'bg-red-500'}`}></div>
                          <p className={`font-bold ${account.isActive ? 'text-green-600' : 'text-red-600'}`}>
                            {account.isActive ? 'Active' : 'Inactive'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex space-x-3 pt-4">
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
