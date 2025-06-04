import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  CreditCard, 
  PiggyBank, 
  Wallet,
  Eye,
  EyeOff,
  ChevronRight,
  CheckCircle
} from "lucide-react";
import { formatCurrency, formatAccountNumber } from "@/lib/auth";
import type { Account } from "@shared/schema";

interface MobileAccountSelectorProps {
  selectedAccountId?: number;
  onSelectAccount: (account: Account) => void;
  excludeAccountId?: number;
  showBalances?: boolean;
  title?: string;
}

export function MobileAccountSelector({ 
  selectedAccountId, 
  onSelectAccount, 
  excludeAccountId,
  showBalances = true,
  title = "Select Account"
}: MobileAccountSelectorProps) {
  const [showBalance, setShowBalance] = useState(true);

  const { data: accounts = [] } = useQuery<Account[]>({
    queryKey: ["/api/accounts"],
  });

  const filteredAccounts = accounts.filter(account => 
    account.isActive && account.id !== excludeAccountId
  );

  const getAccountIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'savings':
        return Wallet;
      case 'checking':
        return CreditCard;
      default:
        return PiggyBank;
    }
  };

  const getAccountColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'savings':
        return 'from-green-500 to-green-600';
      case 'checking':
        return 'from-blue-500 to-blue-600';
      default:
        return 'from-purple-500 to-purple-600';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        {showBalances && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowBalance(!showBalance)}
            className="text-gray-500"
          >
            {showBalance ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </Button>
        )}
      </div>

      <ScrollArea className="h-96">
        <div className="space-y-3">
          {filteredAccounts.map((account) => {
            const IconComponent = getAccountIcon(account.accountType);
            const colorClass = getAccountColor(account.accountType);
            const isSelected = selectedAccountId === account.id;

            return (
              <Card 
                key={account.id} 
                className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                  isSelected ? 'ring-2 ring-blue-500 shadow-md' : ''
                }`}
                onClick={() => onSelectAccount(account)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 flex-1">
                      <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${colorClass} flex items-center justify-center shadow-sm`}>
                        <IconComponent className="text-white h-6 w-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-semibold text-gray-900 truncate">
                            {account.accountName}
                          </h4>
                          <Badge 
                            variant="secondary" 
                            className="text-xs shrink-0"
                          >
                            {account.accountType}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-500 mb-1">
                          {formatAccountNumber(account.accountNumber)}
                        </p>
                        {showBalances && (
                          <p className="text-lg font-bold text-gray-900">
                            {showBalance ? formatCurrency(account.balance) : "****"}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {isSelected && (
                        <CheckCircle className="h-5 w-5 text-blue-500" />
                      )}
                      <ChevronRight className="h-5 w-5 text-gray-400" />
                    </div>
                  </div>

                  {/* Account Status Indicator */}
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${
                        account.isActive ? 'bg-green-500' : 'bg-red-500'
                      }`} />
                      <span className={`text-xs font-medium ${
                        account.isActive ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {account.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    {showBalances && showBalance && (
                      <span className="text-xs text-gray-500">
                        Available Balance
                      </span>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </ScrollArea>

      {filteredAccounts.length === 0 && (
        <Card className="py-8">
          <CardContent className="text-center">
            <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-3" />
            <h3 className="font-medium text-gray-900 mb-1">No Accounts Available</h3>
            <p className="text-sm text-gray-500">
              You need at least one active account to proceed.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}