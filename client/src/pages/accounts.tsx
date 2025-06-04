import { useQuery } from "@tanstack/react-query";
import { Navigation } from "@/components/layout/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PiggyBank, Wallet, Eye, MoreHorizontal } from "lucide-react";
import { formatCurrency, formatAccountNumber } from "@/lib/auth";

export default function Accounts() {
  const { data: accounts = [] } = useQuery({
    queryKey: ["/api/accounts"],
  });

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
                      <Button variant="outline" size="sm" className="flex-1">
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                      <Button size="sm" className="flex-1 bg-bank-primary hover:bg-blue-700">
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
    </div>
  );
}
