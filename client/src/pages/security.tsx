import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  Shield, 
  Key, 
  Mail, 
  Activity, 
  CheckCircle, 
  AlertTriangle, 
  Eye,
  EyeOff,
  Lock,
  Settings,
  Zap,
  FileCheck,
  Wifi,
  Clock,
  AlertCircle,
  TrendingUp,
  Globe,
  Smartphone
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function SecurityPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");

  // Fetch security settings
  const { data: securitySettings, isLoading } = useQuery({
    queryKey: ["/api/security/status"],
    enabled: !!user,
  });

  // Fetch security logs  
  const { data: securityLogs } = useQuery({
    queryKey: ["/api/security/logs"],
    enabled: !!user,
    select: (data) => data?.securityLogs || [],
  });

  // Enable/Disable 2FA
  const toggle2FAMutation = useMutation({
    mutationFn: async (data: { enabled: boolean; code?: string }) => {
      return await apiRequest("/api/security/2fa/toggle", "POST", data);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/security/status"] });
      toast({ 
        title: "2FA settings updated successfully",
        description: data?.message || "Settings have been updated"
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({ 
        title: "Failed to update 2FA settings", 
        description: "Please try again later",
        variant: "destructive" 
      });
    },
  });

  // Send email verification
  const sendEmailMutation = useMutation({
    mutationFn: async (data: { email: string; purpose: string }) => {
      return await apiRequest("/api/security/email/send", "POST", data);
    },
    onSuccess: () => {
      toast({ title: "Verification code sent to your email" });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({ title: "Failed to send verification code", variant: "destructive" });
    },
  });

  // Verify email code
  const verifyEmailMutation = useMutation({
    mutationFn: async (data: { code: string; purpose: string }) => {
      return await apiRequest("/api/security/email/verify", "POST", data);
    },
    onSuccess: () => {
      toast({ title: "Email verified successfully" });
      setVerificationCode("");
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({ title: "Invalid verification code", variant: "destructive" });
    },
  });

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const securityScore = securitySettings?.securityScore || 75;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="space-y-8">
          {/* Header Section */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 p-8 text-white shadow-2xl">
            <div className="absolute inset-0 bg-black/10"></div>
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-white/20 p-3 backdrop-blur-sm">
                  <Shield className="h-8 w-8" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold">Security Center</h1>
                  <p className="text-blue-100 mt-1">Advanced protection and monitoring for your account</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-blue-100">Last security scan</p>
                <p className="text-lg font-semibold">2 minutes ago</p>
              </div>
            </div>
          </div>

          {/* Security Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Security Score Card */}
            <div className="lg:col-span-2">
              <Card className="border-0 shadow-xl bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-3 text-xl">
                      <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-900/30">
                        <Shield className="h-5 w-5 text-blue-600" />
                      </div>
                      Security Score
                    </CardTitle>
                    <Badge variant={securityScore >= 80 ? "default" : securityScore >= 60 ? "secondary" : "destructive"} className="px-3 py-1">
                      {securityScore >= 80 ? "Excellent" : securityScore >= 60 ? "Good" : "Needs Improvement"}
                    </Badge>
                  </div>
                  <CardDescription className="text-sm">
                    Real-time assessment of your account protection level
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <Progress value={securityScore} className="h-3" />
                    </div>
                    <span className="text-3xl font-bold text-blue-600">{securityScore}%</span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="font-medium text-green-800 dark:text-green-200">Strong Password</p>
                        <p className="text-xs text-green-600 dark:text-green-300">Enabled</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                      <AlertTriangle className="h-5 w-5 text-amber-600" />
                      <div>
                        <p className="font-medium text-amber-800 dark:text-amber-200">2FA Setup</p>
                        <p className="text-xs text-amber-600 dark:text-amber-300">Recommended</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                      <Mail className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="font-medium text-blue-800 dark:text-blue-200">Email Verified</p>
                        <p className="text-xs text-blue-600 dark:text-blue-300">Active</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card className="border-0 shadow-xl bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="rounded-lg bg-purple-100 p-2 dark:bg-purple-900/30">
                    <Zap className="h-5 w-5 text-purple-600" />
                  </div>
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start gap-3 h-12">
                  <Key className="h-4 w-4" />
                  Setup 2FA
                </Button>
                <Button variant="outline" className="w-full justify-start gap-3 h-12">
                  <Mail className="h-4 w-4" />
                  Verify Email
                </Button>
                <Button variant="outline" className="w-full justify-start gap-3 h-12">
                  <Activity className="h-4 w-4" />
                  View Activity
                </Button>
                <Button variant="outline" className="w-full justify-start gap-3 h-12">
                  <Settings className="h-4 w-4" />
                  Privacy Settings
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Advanced Security Controls */}
          <Card className="border-0 shadow-xl bg-white/70 dark:bg-slate-800/70 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="rounded-lg bg-indigo-100 p-2 dark:bg-indigo-900/30">
                  <Lock className="h-5 w-5 text-indigo-600" />
                </div>
                Advanced Security Controls
              </CardTitle>
              <CardDescription>
                Configure and manage your security preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="2fa" className="w-full">
                <TabsList className="grid w-full grid-cols-3 h-12 bg-slate-100 dark:bg-slate-700">
                  <TabsTrigger value="2fa" className="gap-2">
                    <Key className="h-4 w-4" />
                    Two-Factor Auth
                  </TabsTrigger>
                  <TabsTrigger value="email" className="gap-2">
                    <Mail className="h-4 w-4" />
                    Email Verification
                  </TabsTrigger>
                  <TabsTrigger value="activity" className="gap-2">
                    <Activity className="h-4 w-4" />
                    Security Activity
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="2fa" className="mt-6 space-y-6">
                  <div className="rounded-xl border bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 p-6">
                    <div className="flex items-start gap-4">
                      <div className="rounded-lg bg-blue-100 p-3 dark:bg-blue-900/50">
                        <Key className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold mb-2">Two-Factor Authentication</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          Secure your account with an additional verification layer using authenticator apps like Google Authenticator, Authy, or Microsoft Authenticator.
                        </p>
                        
                        <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-800 rounded-lg border">
                          <div>
                            <p className="font-medium">Authenticator App</p>
                            <p className="text-sm text-muted-foreground">
                              {securitySettings?.twoFactorEnabled ? "Currently enabled and protecting your account" : "Not configured - recommended for enhanced security"}
                            </p>
                          </div>
                          <Switch
                            checked={securitySettings?.twoFactorEnabled || false}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                toggle2FAMutation.mutate({ enabled: true });
                              } else {
                                if (twoFactorCode) {
                                  toggle2FAMutation.mutate({ enabled: false, code: twoFactorCode });
                                } else {
                                  toast({
                                    title: "Verification Required",
                                    description: "Please enter your 2FA code to disable two-factor authentication",
                                    variant: "destructive",
                                  });
                                }
                              }
                            }}
                          />
                        </div>

                        {securitySettings?.twoFactorEnabled && securitySettings?.qrCode && (
                          <div className="mt-4 p-4 bg-white dark:bg-slate-800 rounded-lg border">
                            <p className="text-sm font-medium mb-2">QR Code for Setup</p>
                            <img src={securitySettings.qrCode} alt="2FA QR Code" className="w-32 h-32 mx-auto" />
                          </div>
                        )}

                        {!securitySettings?.twoFactorEnabled && (
                          <div className="mt-4 space-y-3 p-4 bg-white dark:bg-slate-800 rounded-lg border">
                            <Label htmlFor="2fa-verify">Enter 6-digit code to verify</Label>
                            <div className="flex gap-2">
                              <Input
                                id="2fa-verify"
                                placeholder="000000"
                                value={twoFactorCode}
                                onChange={(e) => setTwoFactorCode(e.target.value)}
                                maxLength={6}
                                className="max-w-48"
                              />
                              <Button
                                onClick={() => {
                                  if (twoFactorCode.length === 6) {
                                    toggle2FAMutation.mutate({ enabled: true, code: twoFactorCode });
                                  }
                                }}
                                disabled={twoFactorCode.length !== 6 || toggle2FAMutation.isPending}
                              >
                                Verify & Enable
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="email" className="mt-6 space-y-6">
                  <div className="rounded-xl border bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950 dark:to-teal-950 p-6">
                    <div className="flex items-start gap-4">
                      <div className="rounded-lg bg-emerald-100 p-3 dark:bg-emerald-900/50">
                        <Mail className="h-6 w-6 text-emerald-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold mb-2">Email Verification</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          Verify your email address for additional security and to receive important account notifications.
                        </p>
                        
                        <div className="space-y-4">
                          <div className="space-y-3">
                            <Label htmlFor="email">Email Address</Label>
                            <div className="flex gap-2">
                              <Input
                                id="email"
                                type="email"
                                placeholder="your-email@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="max-w-64"
                              />
                              <Button
                                onClick={() => {
                                  if (email) {
                                    sendEmailMutation.mutate({ email, purpose: "verification" });
                                  }
                                }}
                                disabled={!email || sendEmailMutation.isPending}
                              >
                                Send Code
                              </Button>
                            </div>
                          </div>

                          <div className="space-y-3">
                            <Label htmlFor="verification-code">Verification Code</Label>
                            <div className="flex gap-2">
                              <Input
                                id="verification-code"
                                placeholder="123456"
                                value={verificationCode}
                                onChange={(e) => setVerificationCode(e.target.value)}
                                maxLength={6}
                                className="max-w-48"
                              />
                              <Button
                                onClick={() => {
                                  if (verificationCode.length === 6) {
                                    verifyEmailMutation.mutate({ code: verificationCode, purpose: "verification" });
                                  }
                                }}
                                disabled={verificationCode.length !== 6 || verifyEmailMutation.isPending}
                              >
                                Verify
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="activity" className="mt-6 space-y-6">
                  <div className="rounded-xl border bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-950 dark:to-purple-950 p-6">
                    <div className="flex items-start gap-4">
                      <div className="rounded-lg bg-violet-100 p-3 dark:bg-violet-900/50">
                        <Activity className="h-6 w-6 text-violet-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold mb-2">Security Activity Monitor</h3>
                        <p className="text-sm text-muted-foreground mb-4">
                          Track login attempts, security events, and account access across all your devices.
                        </p>
                        
                        <div className="space-y-3">
                          {securityLogs && securityLogs.length > 0 ? (
                            securityLogs.map((log: any, index: number) => (
                              <div key={index} className="flex items-center justify-between p-4 bg-white dark:bg-slate-800 rounded-lg border">
                                <div className="flex items-center gap-3">
                                  <div className={`w-2 h-2 rounded-full ${log.success !== false ? 'bg-green-500' : 'bg-red-500'}`} />
                                  <div>
                                    <p className="font-medium">{log.action}</p>
                                    <p className="text-sm text-muted-foreground">
                                      {log.ipAddress} • {new Date(log.timestamp || log.createdAt).toLocaleString()}
                                    </p>
                                  </div>
                                </div>
                                <Badge variant={log.success !== false ? "default" : "destructive"}>
                                  {log.success !== false ? "Success" : "Failed"}
                                </Badge>
                              </div>
                            ))
                          ) : (
                            <div className="text-center py-8 bg-white dark:bg-slate-800 rounded-lg border">
                              <Activity className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                              <p className="text-muted-foreground">No recent security activity</p>
                              <p className="text-sm text-muted-foreground mt-1">Activity will appear here as you use your account</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}