import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { 
  UserPlus, 
  Phone, 
  Mail, 
  Building2,
  Search,
  Send,
  Plus
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { Payee } from "@shared/schema";

const addContactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  accountNumber: z.string().min(1, "Account number is required"),
  routingNumber: z.string().min(1, "Routing number is required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  bankName: z.string().optional(),
});

type AddContactForm = z.infer<typeof addContactSchema>;

interface MobileContactListProps {
  onSelectContact?: (payee: Payee) => void;
  showAddButton?: boolean;
}

export function MobileContactList({ onSelectContact, showAddButton = true }: MobileContactListProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: payees = [] } = useQuery<Payee[]>({
    queryKey: ["/api/payees"],
  });

  const form = useForm<AddContactForm>({
    resolver: zodResolver(addContactSchema),
    defaultValues: {
      name: "",
      accountNumber: "",
      routingNumber: "",
      email: "",
      phone: "",
      bankName: "",
    },
  });

  const addPayeeMutation = useMutation({
    mutationFn: (data: AddContactForm) => apiRequest("POST", "/api/payees", data),
    onSuccess: () => {
      toast({
        title: "Contact Added",
        description: "New contact has been added successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/payees"] });
      form.reset();
      setIsAddDialogOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Add Contact",
        description: error.message || "Failed to add contact.",
        variant: "destructive",
      });
    },
  });

  const filteredPayees = payees.filter(payee =>
    payee.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getAvatarColor = (name: string) => {
    const colors = [
      'bg-blue-500',
      'bg-green-500',
      'bg-purple-500',
      'bg-pink-500',
      'bg-yellow-500',
      'bg-indigo-500',
      'bg-red-500',
      'bg-teal-500'
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  const onSubmit = (data: AddContactForm) => {
    addPayeeMutation.mutate(data);
  };

  return (
    <div className="space-y-4">
      {/* Search and Add Header */}
      <div className="flex items-center space-x-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search contacts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        {showAddButton && (
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="shrink-0">
                <Plus className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center space-x-2">
                  <UserPlus className="h-5 w-5" />
                  <span>Add New Contact</span>
                </DialogTitle>
              </DialogHeader>

              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    placeholder="John Doe"
                    {...form.register('name')}
                  />
                  {form.formState.errors.name && (
                    <p className="text-sm text-red-600 mt-1">{form.formState.errors.name.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="accountNumber">Account Number *</Label>
                    <Input
                      id="accountNumber"
                      placeholder="123456789"
                      {...form.register('accountNumber')}
                    />
                    {form.formState.errors.accountNumber && (
                      <p className="text-sm text-red-600 mt-1">{form.formState.errors.accountNumber.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="routingNumber">Routing Number *</Label>
                    <Input
                      id="routingNumber"
                      placeholder="021000021"
                      {...form.register('routingNumber')}
                    />
                    {form.formState.errors.routingNumber && (
                      <p className="text-sm text-red-600 mt-1">{form.formState.errors.routingNumber.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="bankName">Bank Name</Label>
                  <Input
                    id="bankName"
                    placeholder="Chase Bank"
                    {...form.register('bankName')}
                  />
                </div>

                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    {...form.register('email')}
                  />
                  {form.formState.errors.email && (
                    <p className="text-sm text-red-600 mt-1">{form.formState.errors.email.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    placeholder="+1 (555) 123-4567"
                    {...form.register('phone')}
                  />
                </div>

                <div className="flex space-x-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={() => setIsAddDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={addPayeeMutation.isPending}
                  >
                    {addPayeeMutation.isPending ? "Adding..." : "Add Contact"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Contact List */}
      <div className="space-y-2">
        {filteredPayees.length === 0 ? (
          <Card className="py-8">
            <CardContent className="text-center">
              <UserPlus className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <h3 className="font-medium text-gray-900 mb-1">No contacts found</h3>
              <p className="text-sm text-gray-500 mb-4">
                {searchQuery ? "No contacts match your search." : "Add your first contact to get started."}
              </p>
              {!searchQuery && showAddButton && (
                <Button onClick={() => setIsAddDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Contact
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          filteredPayees.map((payee) => (
            <Card key={payee.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-12 w-12">
                      <AvatarFallback className={`${getAvatarColor(payee.name)} text-white font-semibold`}>
                        {getInitials(payee.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{payee.name}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        {payee.category && (
                          <div className="flex items-center space-x-1">
                            <Building2 className="h-3 w-3" />
                            <span className="capitalize">{payee.category}</span>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        {payee.accountNumber ? `****${payee.accountNumber.slice(-4)}` : 'No account number'}
                      </p>
                    </div>
                  </div>
                  {onSelectContact && (
                    <Button
                      size="sm"
                      onClick={() => onSelectContact(payee)}
                      className="ml-2"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}