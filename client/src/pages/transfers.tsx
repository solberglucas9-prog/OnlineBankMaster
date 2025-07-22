import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navigation } from "@/components/layout/navigation";
import { TransferModal } from "@/components/modals/transfer-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeftRight, Plus } from "lucide-react";
import { formatCurrency, formatDateTime } from "@/lib/auth";

export default function Transfers() {
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);

  const { data: transactions = [] } = useQuery({
    queryKey: ["/api/transactions"],
  });

  const transferTransactions = (transactions as any[]).filter((tx: any) => tx.type === 'transfer');

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Transfers</h1>
            <p className="text-gray-600 mt-2">Transfer money between your accounts</p>
          </div>
          <Button
            onClick={() => setIsTransferModalOpen(true)}
            className="bg-bank-primary hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            New Transfer
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Transfer */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <ArrowLeftRight className="h-5 w-5 mr-2 text-bank-primary" />
                  Quick Transfer
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  Transfer money instantly between your accounts
                </p>
                <Button
                  onClick={() => setIsTransferModalOpen(true)}
                  className="w-full bg-bank-primary hover:bg-blue-700"
                >
                  Start Transfer
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Transfer History */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Transfer History</CardTitle>
              </CardHeader>
              <CardContent>
                {transferTransactions.length > 0 ? (
                  <div className="space-y-4">
                    {transferTransactions.map((transfer) => (
                      <div
                        key={transfer.id}
                        className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <ArrowLeftRight className="h-5 w-5 text-bank-primary" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {transfer.description}
                            </p>
                            <p className="text-sm text-gray-500">
                              {formatDateTime(transfer.createdAt!)}
                            </p>
                            {transfer.reference && (
                              <p className="text-xs text-gray-400">
                                Ref: {transfer.reference}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">
                            {formatCurrency(transfer.amount)}
                          </p>
                          <Badge
                            variant={transfer.status === 'completed' ? 'default' : 'secondary'}
                            className={
                              transfer.status === 'completed'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-800'
                            }
                          >
                            {transfer.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <ArrowLeftRight className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No Transfers Yet
                    </h3>
                    <p className="text-gray-500 mb-4">
                      Start transferring money between your accounts
                    </p>
                    <Button
                      onClick={() => setIsTransferModalOpen(true)}
                      className="bg-bank-primary hover:bg-blue-700"
                    >
                      Make Your First Transfer
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <TransferModal
        open={isTransferModalOpen}
        onOpenChange={setIsTransferModalOpen}
      />
    </div>
  );
}
