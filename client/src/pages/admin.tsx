import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { formatCurrency, formatDate } from "@/lib/auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { adminUserUpdateSchema, adminWireTransferUpdateSchema, systemSettingUpdateSchema, type AdminUserUpdateData, type AdminWireTransferUpdateData, type SystemSettingUpdateData, type SystemSetting, type User, type Transaction, type WireTransfer, type CryptoTransaction, type AdminLog } from "@shared/schema";
import { Shield, Users, CreditCard, ArrowLeftRight, Bitcoin, Activity, Edit, Filter, Lock, Unlock, Settings, Check, Play, DollarSign, Plus, Ban } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function Admin() {
  const [selectedTab, setSelectedTab] = useState("users");
  const [editUserModalOpen, setEditUserModalOpen] = useState(false);
  const [editWireModalOpen, setEditWireModalOpen] = useState(false);
  const [cardPermissionsModalOpen, setCardPermissionsModalOpen] = useState(false);
  const [editSettingModalOpen, setEditSettingModalOpen] = useState(false);
  const [receivingDrafts, setReceivingDrafts] = useState<Record<string, { address: string; network: string }>>({});
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [adjustTargetUser, setAdjustTargetUser] = useState<User | null>(null);
  const [adjustAccountId, setAdjustAccountId] = useState<string>("");
  const [adjustAmount, setAdjustAmount] = useState("");
  const [adjustDescription, setAdjustDescription] = useState("");
  const [createSettingOpen, setCreateSettingOpen] = useState(false);
  const [newSetting, setNewSetting] = useState({ key: "", value: "", category: "general", description: "" });
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedWireTransfer, setSelectedWireTransfer] = useState<WireTransfer | null>(null);
  const [selectedSetting, setSelectedSetting] = useState<SystemSetting | null>(null);
  const [userFilter, setUserFilter] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch admin data
  const { data: users, isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
  });

  const { data: transactions } = useQuery<Transaction[]>({
    queryKey: ["/api/admin/transactions"],
  });

  const { data: wireTransfers } = useQuery<WireTransfer[]>({
    queryKey: ["/api/admin/wire-transfers"],
  });

  const { data: cryptoTransactions } = useQuery<CryptoTransaction[]>({
    queryKey: ["/api/admin/crypto-transactions"],
  });

  const { data: adminLogs } = useQuery<AdminLog[]>({
    queryKey: ["/api/admin/logs"],
  });

  const { data: systemSettings, isLoading: settingsLoading } = useQuery<SystemSetting[]>({
    queryKey: ["/api/admin/settings"],
  });

  const { data: pendingApprovals } = useQuery<any>({
    queryKey: ["/api/admin/approvals/pending"],
  });

  const { data: adjustAccounts } = useQuery<any>({
    queryKey: ["/api/admin/users", adjustTargetUser?.id, "accounts"],
    queryFn: async () => {
      const res = await fetch(`/api/admin/users/${adjustTargetUser?.id}/accounts`, { credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
      return res.json();
    },
    enabled: adjustModalOpen && !!adjustTargetUser,
  });

  const { user: authUser } = useAuth();
  const currentAdmin: any = (authUser as any)?.user ?? authUser;

  const { data: receivingWalletsAdmin } = useQuery<any>({
    queryKey: ["/api/admin/crypto/receiving-wallets"],
    enabled: selectedTab === "receiving-wallets",
  });

  const userForm = useForm<AdminUserUpdateData, any, AdminUserUpdateData>({
    resolver: zodResolver(adminUserUpdateSchema) as any,
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      address: "",
      status: "active",
      role: "user",
    },
  });

  const wireForm = useForm<AdminWireTransferUpdateData, any, AdminWireTransferUpdateData>({
    resolver: zodResolver(adminWireTransferUpdateSchema) as any,
    defaultValues: {
      status: "pending",
      confirmationNumber: "",
      notes: "",
    },
  });

  const settingForm = useForm<SystemSettingUpdateData, any, SystemSettingUpdateData>({
    resolver: zodResolver(systemSettingUpdateSchema) as any,
    defaultValues: {
      value: "",
      description: "",
    },
  });

  // Update user mutation
  const updateUserMutation = useMutation({
    mutationFn: async (data: AdminUserUpdateData) => {
      return await apiRequest("PUT", `/api/admin/users/${selectedUser?.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/logs"] });
      setEditUserModalOpen(false);
      toast({
        title: "Success",
        description: "User updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update user",
        variant: "destructive",
      });
    },
  });

  // Update wire transfer mutation
  const updateWireTransferMutation = useMutation({
    mutationFn: async (data: AdminWireTransferUpdateData) => {
      return await apiRequest("PUT", `/api/admin/wire-transfers/${selectedWireTransfer?.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/wire-transfers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/logs"] });
      setEditWireModalOpen(false);
      toast({
        title: "Success",
        description: "Wire transfer updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update wire transfer",
        variant: "destructive",
      });
    },
  });

  // Update card permissions mutation
  const updateCardPermissionsMutation = useMutation({
    mutationFn: async (data: { userId: number; permissions: any }) => {
      return await apiRequest("PATCH", `/api/admin/users/${data.userId}/card-permissions`, data.permissions);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/logs"] });
      setCardPermissionsModalOpen(false);
      toast({
        title: "Success",
        description: "Card permissions updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update card permissions",
        variant: "destructive",
      });
    },
  });

  // Update system setting mutation
  const updateSettingMutation = useMutation({
    mutationFn: async (data: { key: string; value: string }) => {
      return await apiRequest("PATCH", `/api/admin/settings/${data.key}`, { settingValue: data.value });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/settings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/logs"] });
      setEditSettingModalOpen(false);
      toast({
        title: "Success",
        description: "Setting updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update setting",
        variant: "destructive",
      });
    },
  });

  // Update platform receiving wallet (per coin/network) mutation
  const updateReceivingWalletMutation = useMutation({
    mutationFn: async (data: { cryptocurrency: string; address: string; network: string }) =>
      apiRequest("PATCH", "/api/admin/crypto/receiving-wallet", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/crypto/receiving-wallets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/crypto/receiving-wallets"] });
      toast({
        title: "Success",
        description: "Receiving wallet updated for all users",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update receiving wallet",
        variant: "destructive",
      });
    },
  });

  // Suspend / reactivate a user
  const toggleUserStatusMutation = useMutation({
    mutationFn: async (data: { userId: number; status: string }) =>
      apiRequest("PUT", `/api/admin/users/${data.userId}`, { status: data.status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/logs"] });
      toast({ title: "Success", description: "User status updated" });
    },
    onError: (error: any) => toast({ title: "Error", description: error.message || "Failed to update user status", variant: "destructive" }),
  });

  // Credit/debit a user's account balance
  const adjustBalanceMutation = useMutation({
    mutationFn: async () =>
      apiRequest("POST", `/api/admin/users/${adjustTargetUser?.id}/accounts/${adjustAccountId}/adjustments`, {
        amount: adjustAmount,
        description: adjustDescription || "Admin balance adjustment",
      }),
    onSuccess: async (res: any) => {
      const data = await res.json().catch(() => ({}));
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/logs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/transactions"] });
      setAdjustModalOpen(false);
      setAdjustAmount("");
      setAdjustDescription("");
      toast({
        title: "Balance Adjusted",
        description: `New balance: ${formatCurrency(data?.balanceAfter ?? "0")}`,
      });
    },
    onError: (error: any) => toast({ title: "Error", description: error.message || "Failed to adjust balance", variant: "destructive" }),
  });

  // Create a new system setting
  const createSettingMutation = useMutation({
    mutationFn: async () => apiRequest("POST", "/api/admin/settings", newSetting),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/settings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/logs"] });
      setCreateSettingOpen(false);
      setNewSetting({ key: "", value: "", category: "general", description: "" });
      toast({ title: "Success", description: "Setting created" });
    },
    onError: (error: any) => toast({ title: "Error", description: error.message || "Failed to create setting", variant: "destructive" }),
  });

  const openEditUser = (user: User) => {
    setSelectedUser(user);
    userForm.reset({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email || "",
      phone: user.phone || "",
      address: user.address || "",
      status: user.status || "active",
      role: user.role || "user",
    });
    setEditUserModalOpen(true);
  };

  const openEditWireTransfer = (wireTransfer: WireTransfer) => {
    setSelectedWireTransfer(wireTransfer);
    wireForm.reset({
      status: wireTransfer.status,
      confirmationNumber: wireTransfer.confirmationNumber || "",
      notes: "",
    });
    setEditWireModalOpen(true);
  };

  const onUserSubmit = (data: AdminUserUpdateData) => {
    updateUserMutation.mutate(data);
  };

  const onWireTransferSubmit = (data: AdminWireTransferUpdateData) => {
    updateWireTransferMutation.mutate(data);
  };

  const openEditSetting = (setting: SystemSetting) => {
    setSelectedSetting(setting);
    settingForm.reset({
      value: setting.value,
      description: setting.description || "",
    });
    setEditSettingModalOpen(true);
  };

  const onSettingSubmit = (data: SystemSettingUpdateData) => {
    if (selectedSetting) {
      updateSettingMutation.mutate({
        key: selectedSetting.key,
        value: data.value,
      });
    }
  };

  // Wire transfer fee confirmation functions
  const confirmFeePayment = async (wireTransferId: number) => {
    try {
      await apiRequest("POST", `/api/admin/wire-transfers/${wireTransferId}/confirm-fee`, {});
      queryClient.invalidateQueries({ queryKey: ["/api/admin/wire-transfers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/logs"] });
      toast({
        title: "Success",
        description: "Wire transfer fee payment confirmed",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to confirm fee payment",
        variant: "destructive",
      });
    }
  };

  const processWireTransfer = async (wireTransferId: number) => {
    try {
      await apiRequest("POST", `/api/admin/wire-transfers/${wireTransferId}/process`, {});
      queryClient.invalidateQueries({ queryKey: ["/api/admin/wire-transfers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/logs"] });
      toast({
        title: "Success",
        description: "Wire transfer processing initiated",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to process wire transfer",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case 'suspended':
        return <Badge className="bg-yellow-100 text-yellow-800">Suspended</Badge>;
      case 'inactive':
        return <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>;
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'failed':
        return <Badge className="bg-red-100 text-red-800">Failed</Badge>;
      case 'cancelled':
        return <Badge className="bg-gray-100 text-gray-800">Cancelled</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">{status}</Badge>;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Badge className="bg-blue-100 text-blue-800">Admin</Badge>;
      case 'super_admin':
        return <Badge className="bg-purple-100 text-purple-800">Super Admin</Badge>;
      default:
        return <Badge variant="outline">User</Badge>;
    }
  };

  const filteredUsers = users?.filter(user => 
    user.firstName?.toLowerCase().includes(userFilter.toLowerCase()) ||
    user.lastName?.toLowerCase().includes(userFilter.toLowerCase()) ||
    user.email?.toLowerCase().includes(userFilter.toLowerCase()) ||
    user.username?.toLowerCase().includes(userFilter.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Professional admin header */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 text-white p-6 shadow-sm">
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.25em] text-blue-300">
              ADMINISTRATION CONSOLE
            </p>
            <h1 className="text-3xl font-bold tracking-tight flex items-center mt-1">
              <Shield className="h-8 w-8 mr-3 text-amber-400" />
              Admin Panel
            </h1>
            <p className="text-blue-200 mt-1">
              Full control over users, accounts, approvals, wallets and system settings.
            </p>
            {currentAdmin && (
              <p className="text-sm text-blue-300 mt-2">
                Signed in as{" "}
                <span className="font-semibold text-white">
                  {[currentAdmin.firstName, currentAdmin.lastName].filter(Boolean).join(" ") || currentAdmin.username}
                </span>{" "}
                · {(currentAdmin.role || "admin").replace("_", " ")}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => window.location.href = '/admin/approvals'}
              className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-slate-900 font-semibold"
            >
              <Shield className="h-4 w-4" />
              Pending Approvals
              {(pendingApprovals?.length || 0) > 0 && (
                <Badge className="bg-slate-900 text-white">{pendingApprovals.length}</Badge>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => window.location.href = '/dashboard'}
              className="border-white/40 text-white hover:bg-white/10"
            >
              User Dashboard
            </Button>
          </div>
        </div>
      </div>

      {/* Admin Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="border-l-4 border-l-blue-500 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <span className="rounded-lg bg-blue-100 p-1.5"><Users className="h-4 w-4 text-blue-700" /></span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              {users?.filter(u => u.status === 'active').length || 0} active · {(users?.filter(u => u.status === 'suspended').length || 0)} suspended
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500 hover:shadow-md transition-shadow cursor-pointer" onClick={() => window.location.href = '/admin/approvals'}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <span className="rounded-lg bg-amber-100 p-1.5"><Shield className="h-4 w-4 text-amber-700" /></span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingApprovals?.length || 0}</div>
            <p className="text-xs text-amber-600 font-medium">Click to review deposits & transfers →</p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-emerald-500 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Transactions</CardTitle>
            <span className="rounded-lg bg-emerald-100 p-1.5"><CreditCard className="h-4 w-4 text-emerald-700" /></span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{transactions?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              {transactions?.filter(t => t.status === 'pending').length || 0} pending
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-indigo-500 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Wire Transfers</CardTitle>
            <span className="rounded-lg bg-indigo-100 p-1.5"><ArrowLeftRight className="h-4 w-4 text-indigo-700" /></span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{wireTransfers?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              {wireTransfers?.filter(w => w.status === 'pending').length || 0} pending
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-orange-500 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Crypto Transactions</CardTitle>
            <span className="rounded-lg bg-orange-100 p-1.5"><Bitcoin className="h-4 w-4 text-orange-700" /></span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cryptoTransactions?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              {cryptoTransactions?.filter(c => c.status === 'pending' || c.status === 'pending_approval').length || 0} pending
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-slate-500 hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Settings</CardTitle>
            <span className="rounded-lg bg-slate-200 p-1.5"><Settings className="h-4 w-4 text-slate-700" /></span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemSettings?.length || 0}</div>
            <p className="text-xs text-muted-foreground">Configurable platform parameters</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="wire-transfers">Wire Transfers</TabsTrigger>
          <TabsTrigger value="crypto">Crypto Transactions</TabsTrigger>
          <TabsTrigger value="receiving-wallets">Receiving Wallets</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="logs">Admin Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>User Management</CardTitle>
                  <CardDescription>Manage user accounts, roles, and status</CardDescription>
                </div>
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-gray-500" />
                  <Input
                    placeholder="Search users..."
                    value={userFilter}
                    onChange={(e) => setUserFilter(e.target.value)}
                    className="w-64"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <div className="text-center py-8">Loading users...</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Card Access</TableHead>
                      <TableHead>Last Login</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers?.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{user.firstName} {user.lastName}</div>
                            <div className="text-sm text-gray-600">@{user.username}</div>
                          </div>
                        </TableCell>
                        <TableCell>{user.email || 'N/A'}</TableCell>
                        <TableCell>{getRoleBadge(user.role || 'user')}</TableCell>
                        <TableCell>{getStatusBadge(user.status || 'active')}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {user.cardOrderingEnabled ? (
                              <Badge variant="default" className="text-xs">
                                <CreditCard className="h-3 w-3 mr-1" />
                                Enabled
                              </Badge>
                            ) : (
                              <Badge variant="secondary" className="text-xs">
                                <Lock className="h-3 w-3 mr-1" />
                                Disabled
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {user.lastLogin ? formatDate(user.lastLogin) : 'Never'}
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEditUser(user)}
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedUser(user);
                                setCardPermissionsModalOpen(true);
                              }}
                            >
                              <Settings className="h-4 w-4 mr-1" />
                              Cards
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setAdjustTargetUser(user);
                                setAdjustAccountId("");
                                setAdjustAmount("");
                                setAdjustDescription("");
                                setAdjustModalOpen(true);
                              }}
                            >
                              <DollarSign className="h-4 w-4 mr-1" />
                              Balance
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className={user.status === 'suspended' ? "text-green-700 border-green-300 hover:bg-green-50" : "text-red-700 border-red-300 hover:bg-red-50"}
                              disabled={toggleUserStatusMutation.isPending}
                              onClick={() => toggleUserStatusMutation.mutate({
                                userId: user.id,
                                status: user.status === 'suspended' ? 'active' : 'suspended',
                              })}
                            >
                              <Ban className="h-4 w-4 mr-1" />
                              {user.status === 'suspended' ? 'Activate' : 'Suspend'}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Transaction Management</CardTitle>
              <CardDescription>Monitor and manage all banking transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions?.slice(0, 20).map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-mono">{transaction.id}</TableCell>
                      <TableCell className="capitalize">{transaction.type.replace('_', ' ')}</TableCell>
                      <TableCell>{formatCurrency(transaction.amount)}</TableCell>
                      <TableCell>{getStatusBadge(transaction.status)}</TableCell>
                      <TableCell>{formatDate(transaction.createdAt as Date)}</TableCell>
                      <TableCell className="max-w-xs truncate">{transaction.description}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="wire-transfers" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Wire Transfer Management</CardTitle>
              <CardDescription>Monitor and manage wire transfers</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Recipient</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Fee Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {wireTransfers?.slice(0, 20).map((wireTransfer) => (
                    <TableRow key={wireTransfer.id}>
                      <TableCell className="font-mono">{wireTransfer.id}</TableCell>
                      <TableCell className="capitalize">{wireTransfer.isInternational ? "international" : "domestic"}</TableCell>
                      <TableCell>{formatCurrency(wireTransfer.amount)}</TableCell>
                      <TableCell>{wireTransfer.recipientName}</TableCell>
                      <TableCell>{getStatusBadge(wireTransfer.status)}</TableCell>
                      <TableCell>
                        {wireTransfer.feePaymentConfirmed ? (
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            Fee Confirmed
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                            Fee Pending
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>{formatDate(wireTransfer.createdAt as Date)}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          {!wireTransfer.feePaymentConfirmed && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-green-600 border-green-300 hover:bg-green-50"
                              onClick={() => confirmFeePayment(wireTransfer.id)}
                            >
                              <Check className="h-4 w-4 mr-1" />
                              Confirm Fee
                            </Button>
                          )}
                          {wireTransfer.feePaymentConfirmed && wireTransfer.status === 'fee_confirmed' && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-blue-600 border-blue-300 hover:bg-blue-50"
                              onClick={() => processWireTransfer(wireTransfer.id)}
                            >
                              <Play className="h-4 w-4 mr-1" />
                              Process
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEditWireTransfer(wireTransfer)}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="crypto" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Crypto Transaction Management</CardTitle>
              <CardDescription>Monitor cryptocurrency deposits and withdrawals</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Crypto</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>USD Value</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Receipt</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cryptoTransactions?.slice(0, 20).map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-mono">{transaction.id}</TableCell>
                      <TableCell className="capitalize">{transaction.type}</TableCell>
                      <TableCell>{transaction.cryptocurrency}</TableCell>
                      <TableCell className="font-mono">
                        {parseFloat(transaction.amount).toFixed(8)}
                      </TableCell>
                      <TableCell>{formatCurrency(transaction.amount)}</TableCell>
                      <TableCell>{getStatusBadge(transaction.status)}</TableCell>
                      <TableCell>{formatDate(transaction.createdAt as Date)}</TableCell>
                      <TableCell>
                        {transaction.type === "deposit" && transaction.receiptFileName ? (
                          <a
                            href={`/api/crypto/transactions/${transaction.id}/receipt`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-600 hover:underline font-medium"
                          >
                            View
                          </a>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="receiving-wallets" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Platform Receiving Wallets</CardTitle>
              <CardDescription>
                Set the wallet address and network users must send crypto deposits to, per coin. Applies to all users immediately. Deposits still credit each user's own wallet balance after approval.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {receivingWalletsAdmin?.map((item: any) => {
                const draft = receivingDrafts[item.cryptocurrency];
                const address = draft?.address ?? item.address ?? "";
                const network = draft?.network ?? item.network;
                return (
                  <div key={item.cryptocurrency} className="grid gap-3 border rounded-lg p-4 md:grid-cols-[170px_1fr_220px_auto] md:items-end">
                    <div>
                      <div className="font-semibold">{item.cryptocurrency}</div>
                      <div className="text-xs text-gray-500 break-all">
                        Current: {item.address ? `${item.address} (${item.network})` : "Not set — users use their own wallet address"}
                      </div>
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">Receiving Address</label>
                      <Input
                        value={address}
                        onChange={(e) => setReceivingDrafts(prev => ({ ...prev, [item.cryptocurrency]: { address: e.target.value, network } }))}
                        placeholder={`Enter ${item.cryptocurrency} wallet address`}
                        className="font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">Network</label>
                      <Select value={network} onValueChange={(v) => setReceivingDrafts(prev => ({ ...prev, [item.cryptocurrency]: { address, network: v } }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {(item.networks || []).map((n: string) => (
                            <SelectItem key={n} value={n}>{n}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      size="sm"
                      disabled={!address.trim() || updateReceivingWalletMutation.isPending}
                      onClick={() => updateReceivingWalletMutation.mutate({ cryptocurrency: item.cryptocurrency, address: address.trim(), network })}
                    >
                      Save
                    </Button>
                  </div>
                );
              })}
              {!receivingWalletsAdmin && (
                <p className="text-sm text-gray-500">Loading receiving wallets…</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="h-5 w-5 mr-2" />
                Admin Activity Logs
              </CardTitle>
              <CardDescription>Track all administrative actions and changes</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Admin</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Entity</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>IP Address</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {adminLogs?.slice(0, 20).map((log) => (
                    <TableRow key={log.id}>
                      <TableCell>Admin #{log.adminUserId}</TableCell>
                      <TableCell className="capitalize">{log.action.replace('_', ' ')}</TableCell>
                      <TableCell className="capitalize">{(log.targetTable ?? "").replace('_', ' ')}</TableCell>
                      <TableCell>{log.targetUserId ? `User #${log.targetUserId}` : `${log.targetTable} #${log.targetRecordId}`}</TableCell>
                      <TableCell>{formatDate(log.createdAt as Date)}</TableCell>
                      <TableCell className="font-mono">{log.ipAddress || 'N/A'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap justify-between items-center gap-3">
                <div>
                  <CardTitle>System Settings</CardTitle>
                  <CardDescription>All platform parameters — fees, limits, crypto receiving wallets and more. Changes take effect immediately.</CardDescription>
                </div>
                <Button size="sm" onClick={() => setCreateSettingOpen(true)}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add Setting
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {settingsLoading ? (
                <div className="text-center py-8">Loading settings...</div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Setting</TableHead>
                      <TableHead>Current Value</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {systemSettings?.map((setting) => (
                      <TableRow key={setting.id}>
                        <TableCell>
                          <div className="font-medium">{setting.key.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}</div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {setting.category === 'decimal' && (
                              <span className="font-semibold text-green-600">
                                ${parseFloat(setting.value).toFixed(2)}
                              </span>
                            )}
                            {setting.category !== 'decimal' && (
                              <span className="font-semibold break-all">{setting.value}</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {setting.category}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-xs">
                          <div className="text-sm text-gray-600">{setting.description || 'No description'}</div>
                        </TableCell>
                        <TableCell>
                          {setting.isEditable && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEditSetting(setting)}
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Edit
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit User Modal */}
      <Dialog open={editUserModalOpen} onOpenChange={setEditUserModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update user information, role, and status
            </DialogDescription>
          </DialogHeader>
          <Form {...userForm}>
            <form onSubmit={userForm.handleSubmit(onUserSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={userForm.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={userForm.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={userForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={userForm.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={userForm.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select role" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="user">User</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="super_admin">Super Admin</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={userForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="suspended">Suspended</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setEditUserModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={updateUserMutation.isPending}>
                  {updateUserMutation.isPending ? "Updating..." : "Update User"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Edit Wire Transfer Modal */}
      <Dialog open={editWireModalOpen} onOpenChange={setEditWireModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Wire Transfer</DialogTitle>
            <DialogDescription>
              Update wire transfer status and details
            </DialogDescription>
          </DialogHeader>
          <Form {...wireForm}>
            <form onSubmit={wireForm.handleSubmit(onWireTransferSubmit)} className="space-y-4">
              <FormField
                control={wireForm.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={wireForm.control}
                name="confirmationNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Confirmation Number</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter confirmation number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={wireForm.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Admin Notes</FormLabel>
                    <FormControl>
                      <Input placeholder="Internal notes" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setEditWireModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={updateWireTransferMutation.isPending}>
                  {updateWireTransferMutation.isPending ? "Updating..." : "Update Transfer"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Card Permissions Management Modal */}
      <Dialog open={cardPermissionsModalOpen} onOpenChange={setCardPermissionsModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Manage Card Permissions</DialogTitle>
            <DialogDescription>
              Control debit card functionalities for {selectedUser?.firstName} {selectedUser?.lastName}
            </DialogDescription>
          </DialogHeader>
          {selectedUser && (
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="space-y-0.5">
                    <div className="font-medium">Card Ordering</div>
                    <div className="text-sm text-gray-500">
                      Allow user to order new debit cards
                    </div>
                  </div>
                  <Switch
                    checked={selectedUser.cardOrderingEnabled || false}
                    onCheckedChange={(checked) => {
                      updateCardPermissionsMutation.mutate({
                        userId: selectedUser.id,
                        permissions: { cardOrderingEnabled: checked }
                      });
                    }}
                  />
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="space-y-0.5">
                    <div className="font-medium">Card Management</div>
                    <div className="text-sm text-gray-500">
                      Allow user to view and manage existing cards
                    </div>
                  </div>
                  <Switch
                    checked={selectedUser.cardManagementEnabled || false}
                    onCheckedChange={(checked) => {
                      updateCardPermissionsMutation.mutate({
                        userId: selectedUser.id,
                        permissions: { cardManagementEnabled: checked }
                      });
                    }}
                  />
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="space-y-0.5">
                    <div className="font-medium">Lock/Unlock Controls</div>
                    <div className="text-sm text-gray-500">
                      Allow user to lock and unlock their cards
                    </div>
                  </div>
                  <Switch
                    checked={selectedUser.cardLockUnlockEnabled || false}
                    onCheckedChange={(checked) => {
                      updateCardPermissionsMutation.mutate({
                        userId: selectedUser.id,
                        permissions: { cardLockUnlockEnabled: checked }
                      });
                    }}
                  />
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="space-y-0.5">
                    <div className="font-medium">Spending Limits</div>
                    <div className="text-sm text-gray-500">
                      Allow user to modify card spending limits
                    </div>
                  </div>
                  <Switch
                    checked={selectedUser.cardLimitsEnabled || false}
                    onCheckedChange={(checked) => {
                      updateCardPermissionsMutation.mutate({
                        userId: selectedUser.id,
                        permissions: { cardLimitsEnabled: checked }
                      });
                    }}
                  />
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-center space-x-2 text-blue-700">
                  <Shield className="h-5 w-5" />
                  <div className="font-medium">Security Notice</div>
                </div>
                <p className="text-sm text-blue-600 mt-2">
                  Changes to card permissions take effect immediately and will be logged for security purposes.
                </p>
              </div>

              <div className="flex justify-end space-x-2">
                <Button 
                  variant="outline" 
                  onClick={() => setCardPermissionsModalOpen(false)}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Setting Modal */}
      <Dialog open={editSettingModalOpen} onOpenChange={setEditSettingModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit System Setting</DialogTitle>
            <DialogDescription>
              Update the value for {selectedSetting?.key?.replace(/_/g, ' ')}
            </DialogDescription>
          </DialogHeader>
          <Form {...settingForm}>
            <form onSubmit={settingForm.handleSubmit(onSettingSubmit)} className="space-y-4">
              <FormField
                control={settingForm.control}
                name="value"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Value {selectedSetting?.category === 'decimal' && '(USD)'}
                    </FormLabel>
                    <FormControl>
                      <Input 
                        type={selectedSetting?.category === 'decimal' ? 'number' : 'text'}
                        step={selectedSetting?.category === 'decimal' ? '0.01' : undefined}
                        min={selectedSetting?.category === 'decimal' ? '0' : undefined}
                        placeholder={selectedSetting?.category === 'decimal' ? 'Enter amount' : 'Enter value'}
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {selectedSetting?.description && (
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="text-sm text-blue-700">
                    <strong>Description:</strong> {selectedSetting.description}
                  </div>
                </div>
              )}

              <div className="bg-amber-50 p-3 rounded-lg">
                <div className="text-sm text-amber-700">
                  <strong>Note:</strong> Changes to system settings take effect immediately and will be logged for audit purposes.
                </div>
              </div>

              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setEditSettingModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={updateSettingMutation.isPending}>
                  {updateSettingMutation.isPending ? "Updating..." : "Update Setting"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Balance Adjustment Modal */}
      <Dialog open={adjustModalOpen} onOpenChange={setAdjustModalOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Adjust Balance — {adjustTargetUser ? `${adjustTargetUser.firstName} ${adjustTargetUser.lastName}` : ""}</DialogTitle>
            <DialogDescription>
              Credit (positive amount) or debit (negative amount) one of this user's accounts. Recorded in transactions and the admin audit log.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Account</label>
              <Select value={adjustAccountId || undefined} onValueChange={setAdjustAccountId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select account" />
                </SelectTrigger>
                <SelectContent>
                  {(adjustAccounts || []).map((acc: any) => (
                    <SelectItem key={acc.id} value={String(acc.id)}>
                      {acc.accountName} ({acc.accountNumber}) — {formatCurrency(acc.balance)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {adjustModalOpen && adjustAccounts && adjustAccounts.length === 0 && (
                <p className="text-sm text-gray-500 mt-1">This user has no accounts.</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium">Amount (USD)</label>
              <Input
                type="number"
                step="0.01"
                placeholder="e.g. 100.00 to credit, -50.00 to debit"
                value={adjustAmount}
                onChange={(e) => setAdjustAmount(e.target.value)}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Description</label>
              <Input
                placeholder="Reason for adjustment"
                value={adjustDescription}
                onChange={(e) => setAdjustDescription(e.target.value)}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => setAdjustModalOpen(false)}>
                Cancel
              </Button>
              <Button
                disabled={!adjustAccountId || !adjustAmount || adjustBalanceMutation.isPending}
                onClick={() => adjustBalanceMutation.mutate()}
              >
                {adjustBalanceMutation.isPending ? "Applying..." : "Apply Adjustment"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Setting Modal */}
      <Dialog open={createSettingOpen} onOpenChange={setCreateSettingOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add System Setting</DialogTitle>
            <DialogDescription>Create a new platform parameter. Takes effect immediately.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Key</label>
              <Input
                placeholder="e.g. daily_transfer_limit"
                value={newSetting.key}
                onChange={(e) => setNewSetting({ ...newSetting, key: e.target.value })}
                className="font-mono"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Value</label>
              <Input
                placeholder="Setting value"
                value={newSetting.value}
                onChange={(e) => setNewSetting({ ...newSetting, value: e.target.value })}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Category</label>
              <Select value={newSetting.category} onValueChange={(v) => setNewSetting({ ...newSetting, category: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="fees">Fees</SelectItem>
                  <SelectItem value="limits">Limits</SelectItem>
                  <SelectItem value="crypto">Crypto</SelectItem>
                  <SelectItem value="security">Security</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-medium">Description</label>
              <Input
                placeholder="What does this setting control?"
                value={newSetting.description}
                onChange={(e) => setNewSetting({ ...newSetting, description: e.target.value })}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => setCreateSettingOpen(false)}>
                Cancel
              </Button>
              <Button
                disabled={!newSetting.key.trim() || !newSetting.value.trim() || createSettingMutation.isPending}
                onClick={() => createSettingMutation.mutate()}
              >
                {createSettingMutation.isPending ? "Creating..." : "Create Setting"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}