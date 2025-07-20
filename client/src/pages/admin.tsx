import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { formatCurrency, formatDate } from "@/lib/auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { adminUserUpdateSchema, adminWireTransferUpdateSchema, systemSettingUpdateSchema, type AdminUserUpdateData, type AdminWireTransferUpdateData, type SystemSettingUpdateData, type SystemSetting, type User, type Transaction, type WireTransfer, type CryptoTransaction, type AdminLog } from "@shared/schema";
import { Shield, Users, CreditCard, ArrowLeftRight, Bitcoin, Activity, Edit, Eye, Filter, Lock, Unlock, Settings, Check, Play } from "lucide-react";

export default function Admin() {
  const [selectedTab, setSelectedTab] = useState("users");
  const [editUserModalOpen, setEditUserModalOpen] = useState(false);
  const [editWireModalOpen, setEditWireModalOpen] = useState(false);
  const [cardPermissionsModalOpen, setCardPermissionsModalOpen] = useState(false);
  const [editSettingModalOpen, setEditSettingModalOpen] = useState(false);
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
    select: (data) => data?.filter(setting => setting.category === 'fees') || [],
  });

  const userForm = useForm<AdminUserUpdateData>({
    resolver: zodResolver(adminUserUpdateSchema),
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

  const wireForm = useForm<AdminWireTransferUpdateData>({
    resolver: zodResolver(adminWireTransferUpdateSchema),
    defaultValues: {
      status: "pending",
      confirmationNumber: "",
      notes: "",
    },
  });

  const settingForm = useForm<SystemSettingUpdateData>({
    resolver: zodResolver(systemSettingUpdateSchema),
    defaultValues: {
      settingKey: "",
      settingValue: "",
      description: "",
    },
  });

  // Update user mutation
  const updateUserMutation = useMutation({
    mutationFn: async (data: AdminUserUpdateData) => {
      return await apiRequest("PUT", `/api/admin/users/${data.userId}`, data);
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
      return await apiRequest("PUT", `/api/admin/wire-transfers/${data.wireTransferId}`, data);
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

  const openEditUser = (user: User) => {
    setSelectedUser(user);
    userForm.reset({
      userId: user.id,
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
      wireTransferId: wireTransfer.id,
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
      settingKey: setting.settingKey,
      settingValue: setting.settingValue,
      description: setting.description || "",
    });
    setEditSettingModalOpen(true);
  };

  const onSettingSubmit = (data: SystemSettingUpdateData) => {
    if (selectedSetting) {
      updateSettingMutation.mutate({
        key: selectedSetting.settingKey,
        value: data.settingValue,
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center">
            <Shield className="h-8 w-8 mr-3 text-blue-600" />
            Admin Panel
          </h1>
          <p className="text-gray-600">Manage users, transactions, and system operations</p>
        </div>
        <Button
          onClick={() => window.location.href = '/admin/approvals'}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
        >
          <Shield className="h-4 w-4" />
          Pending Approvals
        </Button>
      </div>

      {/* Admin Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              {users?.filter(u => u.status === 'active').length || 0} active users
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Transactions</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{transactions?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              {transactions?.filter(t => t.status === 'pending').length || 0} pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Wire Transfers</CardTitle>
            <ArrowLeftRight className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{wireTransfers?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              {wireTransfers?.filter(w => w.status === 'pending').length || 0} pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Crypto Transactions</CardTitle>
            <Bitcoin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cryptoTransactions?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              {cryptoTransactions?.filter(c => c.status === 'pending').length || 0} pending
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="wire-transfers">Wire Transfers</TabsTrigger>
          <TabsTrigger value="crypto">Crypto Transactions</TabsTrigger>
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
                      <TableCell>{formatDate(transaction.createdAt)}</TableCell>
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
                      <TableCell className="capitalize">{wireTransfer.wireType}</TableCell>
                      <TableCell>{formatCurrency(wireTransfer.amount)}</TableCell>
                      <TableCell>{wireTransfer.recipientName}</TableCell>
                      <TableCell>{getStatusBadge(wireTransfer.status)}</TableCell>
                      <TableCell>
                        {wireTransfer.feePaymentStatus === 'confirmed' ? (
                          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                            Fee Confirmed
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">
                            Fee Pending
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>{formatDate(wireTransfer.createdAt)}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          {wireTransfer.feePaymentStatus === 'pending' && (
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
                          {wireTransfer.feePaymentStatus === 'confirmed' && wireTransfer.status === 'fee_confirmed' && (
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
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {cryptoTransactions?.slice(0, 20).map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell className="font-mono">{transaction.id}</TableCell>
                      <TableCell className="capitalize">{transaction.transactionType}</TableCell>
                      <TableCell>{transaction.cryptocurrency}</TableCell>
                      <TableCell className="font-mono">
                        {parseFloat(transaction.cryptoAmount).toFixed(8)}
                      </TableCell>
                      <TableCell>{formatCurrency(transaction.usdAmount)}</TableCell>
                      <TableCell>{getStatusBadge(transaction.status)}</TableCell>
                      <TableCell>{formatDate(transaction.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
                      <TableCell className="capitalize">{log.entityType.replace('_', ' ')}</TableCell>
                      <TableCell>{log.targetUserId ? `User #${log.targetUserId}` : `${log.entityType} #${log.entityId}`}</TableCell>
                      <TableCell>{formatDate(log.createdAt)}</TableCell>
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
              <CardTitle>System Settings</CardTitle>
              <CardDescription>Manage system-wide settings including fees and limits</CardDescription>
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
                      <TableHead>Type</TableHead>
                      <TableHead>Description</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {systemSettings?.map((setting) => (
                      <TableRow key={setting.id}>
                        <TableCell>
                          <div className="font-medium">{setting.settingKey.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            {setting.settingType === 'decimal' && (
                              <span className="font-semibold text-green-600">
                                ${parseFloat(setting.settingValue).toFixed(2)}
                              </span>
                            )}
                            {setting.settingType !== 'decimal' && (
                              <span className="font-semibold">{setting.settingValue}</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {setting.settingType}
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
              Update the value for {selectedSetting?.settingKey?.replace(/_/g, ' ')}
            </DialogDescription>
          </DialogHeader>
          <Form {...settingForm}>
            <form onSubmit={settingForm.handleSubmit(onSettingSubmit)} className="space-y-4">
              <FormField
                control={settingForm.control}
                name="settingValue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Value {selectedSetting?.settingType === 'decimal' && '(USD)'}
                    </FormLabel>
                    <FormControl>
                      <Input 
                        type={selectedSetting?.settingType === 'decimal' ? 'number' : 'text'}
                        step={selectedSetting?.settingType === 'decimal' ? '0.01' : undefined}
                        min={selectedSetting?.settingType === 'decimal' ? '0' : undefined}
                        placeholder={selectedSetting?.settingType === 'decimal' ? 'Enter amount' : 'Enter value'}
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
    </div>
  );
}