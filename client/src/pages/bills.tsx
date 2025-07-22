import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navigation } from "@/components/layout/navigation";
import { BillPaymentModal } from "@/components/modals/bill-payment-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Plus, Calendar } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/auth";

export default function Bills() {
  const [isBillPayModalOpen, setIsBillPayModalOpen] = useState(false);

  const { data: billPayments = [] } = useQuery({
    queryKey: ["/api/bill-payments"],
  });

  const { data: payees = [] } = useQuery({
    queryKey: ["/api/payees"],
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Pay Bills</h1>
            <p className="text-gray-600 mt-2">Manage your bill payments and payees</p>
          </div>
          <Button
            onClick={() => setIsBillPayModalOpen(true)}
            className="bg-bank-primary hover:bg-blue-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Pay Bill
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Saved Payees */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="h-5 w-5 mr-2 text-bank-primary" />
                  Saved Payees
                </CardTitle>
              </CardHeader>
              <CardContent>
                {(payees as any[]).length > 0 ? (
                  <div className="space-y-3">
                    {(payees as any[]).map((payee: any) => (
                      <div
                        key={payee.id}
                        className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                        onClick={() => setIsBillPayModalOpen(true)}
                      >
                        <p className="font-medium text-gray-900">{payee.name}</p>
                        <p className="text-sm text-gray-500">{payee.category}</p>
                        {payee.accountNumber && (
                          <p className="text-xs text-gray-400">
                            Account: {payee.accountNumber}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-gray-500 mb-4">No saved payees</p>
                    <Button
                      onClick={() => setIsBillPayModalOpen(true)}
                      size="sm"
                      className="bg-bank-primary hover:bg-blue-700"
                    >
                      Add Payee
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Bill Payment History */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Payment History</CardTitle>
              </CardHeader>
              <CardContent>
                {(billPayments as any[]).length > 0 ? (
                  <div className="space-y-4">
                    {(billPayments as any[]).map((payment: any) => (
                      <div
                        key={payment.id}
                        className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                            <CreditCard className="h-5 w-5 text-bank-success" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              Payment to {payment.payee?.name}
                            </p>
                            <div className="flex items-center space-x-2 text-sm text-gray-500">
                              <Calendar className="h-4 w-4" />
                              <span>Scheduled: {formatDate(payment.scheduledDate)}</span>
                            </div>
                            {payment.reference && (
                              <p className="text-xs text-gray-400">
                                Ref: {payment.reference}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">
                            {formatCurrency(payment.amount)}
                          </p>
                          <Badge
                            variant={
                              payment.status === 'processed'
                                ? 'default'
                                : payment.status === 'scheduled'
                                ? 'secondary'
                                : 'destructive'
                            }
                            className={
                              payment.status === 'processed'
                                ? 'bg-green-100 text-green-800'
                                : payment.status === 'scheduled'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-red-100 text-red-800'
                            }
                          >
                            {payment.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No Bill Payments Yet
                    </h3>
                    <p className="text-gray-500 mb-4">
                      Start paying your bills online for convenience
                    </p>
                    <Button
                      onClick={() => setIsBillPayModalOpen(true)}
                      className="bg-bank-primary hover:bg-blue-700"
                    >
                      Pay Your First Bill
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <BillPaymentModal
        open={isBillPayModalOpen}
        onOpenChange={setIsBillPayModalOpen}
      />
    </div>
  );
}
