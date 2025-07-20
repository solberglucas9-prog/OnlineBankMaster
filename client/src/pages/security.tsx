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
import { Shield, Smartphone, Key, Activity, AlertTriangle, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function SecurityPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [twoFactorCode, setTwoFactorCode] = useState("");

  // Fetch security settings
  const { data: securitySettings, isLoading } = useQuery({
    queryKey: ["/api/security/settings"],
    enabled: !!user,
  });

  // Fetch security logs
  const { data: securityLogs } = useQuery({
    queryKey: ["/api/security/logs"],
    enabled: !!user,
  });

  // Enable/Disable 2FA
  const toggle2FAMutation = useMutation({
    mutationFn: async (data: { enabled: boolean; code?: string }) => {
      return await apiRequest("/api/security/2fa/toggle", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/security/settings"] });
      toast({ title: "2FA settings updated successfully" });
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
      toast({ title: "Failed to update 2FA settings", variant: "destructive" });
    },
  });

  // Send SMS verification
  const sendSMSMutation = useMutation({
    mutationFn: async (data: { phoneNumber: string; purpose: string }) => {
      return await apiRequest("/api/security/sms/send", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({ title: "Verification code sent to your phone" });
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

  // Verify SMS code
  const verifySMSMutation = useMutation({
    mutationFn: async (data: { code: string; purpose: string }) => {
      return await apiRequest("/api/security/sms/verify", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({ title: "Phone number verified successfully" });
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

  const securityScore = securitySettings?.securityScore || 65;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Shield className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Security Center</h1>
            <p className="text-muted-foreground">Manage your account security and privacy settings</p>
          </div>
        </div>

        {/* Security Score Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Security Score
            </CardTitle>
            <CardDescription>
              Your overall account security strength
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Progress value={securityScore} className="w-32" />
                <span className="text-2xl font-bold">{securityScore}%</span>
              </div>
              <Badge variant={securityScore >= 80 ? "default" : securityScore >= 60 ? "secondary" : "destructive"}>
                {securityScore >= 80 ? "Excellent" : securityScore >= 60 ? "Good" : "Needs Improvement"}
              </Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm">Strong Password</span>
              </div>
              <div className="flex items-center gap-2 p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/20">
                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                <span className="text-sm">2FA Recommended</span>
              </div>
              <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                <Smartphone className="h-4 w-4 text-blue-600" />
                <span className="text-sm">Phone Verified</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="2fa" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="2fa">Two-Factor Auth</TabsTrigger>
            <TabsTrigger value="phone">Phone Verification</TabsTrigger>
            <TabsTrigger value="activity">Security Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="2fa" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="h-5 w-5" />
                  Two-Factor Authentication
                </CardTitle>
                <CardDescription>
                  Add an extra layer of security to your account
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Authenticator App</p>
                    <p className="text-sm text-muted-foreground">
                      Use Google Authenticator, Authy, or similar apps
                    </p>
                  </div>
                  <Switch
                    checked={securitySettings?.twoFactorEnabled || false}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        // Enable 2FA
                        toggle2FAMutation.mutate({ enabled: true });
                      } else {
                        // Disable 2FA with verification
                        if (twoFactorCode) {
                          toggle2FAMutation.mutate({ enabled: false, code: twoFactorCode });
                        } else {
                          toast({ title: "Enter your 2FA code to disable", variant: "destructive" });
                        }
                      }
                    }}
                  />
                </div>

                {securitySettings?.twoFactorEnabled && (
                  <div className="space-y-3 p-4 border rounded-lg">
                    <p className="text-sm font-medium">Disable Two-Factor Authentication</p>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Enter 6-digit code"
                        value={twoFactorCode}
                        onChange={(e) => setTwoFactorCode(e.target.value)}
                        maxLength={6}
                        className="max-w-48"
                      />
                      <Button
                        onClick={() => {
                          if (twoFactorCode.length === 6) {
                            toggle2FAMutation.mutate({ enabled: false, code: twoFactorCode });
                          }
                        }}
                        disabled={twoFactorCode.length !== 6 || toggle2FAMutation.isPending}
                        variant="destructive"
                      >
                        Disable 2FA
                      </Button>
                    </div>
                  </div>
                )}

                {!securitySettings?.twoFactorEnabled && securitySettings?.qrCode && (
                  <div className="space-y-3 p-4 border rounded-lg">
                    <p className="text-sm font-medium">Scan QR Code with your authenticator app</p>
                    <img src={securitySettings.qrCode} alt="QR Code" className="w-48 h-48" />
                    <div className="space-y-2">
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
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="phone" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Smartphone className="h-5 w-5" />
                  Phone Verification
                </CardTitle>
                <CardDescription>
                  Verify your phone number for additional security
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label htmlFor="phone">Phone Number</Label>
                  <div className="flex gap-2">
                    <Input
                      id="phone"
                      placeholder="+1 (555) 123-4567"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="max-w-64"
                    />
                    <Button
                      onClick={() => {
                        if (phoneNumber) {
                          sendSMSMutation.mutate({ phoneNumber, purpose: "verification" });
                        }
                      }}
                      disabled={!phoneNumber || sendSMSMutation.isPending}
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
                          verifySMSMutation.mutate({ code: verificationCode, purpose: "verification" });
                        }
                      }}
                      disabled={verificationCode.length !== 6 || verifySMSMutation.isPending}
                    >
                      Verify
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Recent Security Activity
                </CardTitle>
                <CardDescription>
                  Monitor login attempts and security events
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {securityLogs && securityLogs.length > 0 ? (
                    securityLogs.map((log: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${log.success ? 'bg-green-500' : 'bg-red-500'}`} />
                          <div>
                            <p className="font-medium">{log.action}</p>
                            <p className="text-sm text-muted-foreground">
                              {log.ipAddress} • {new Date(log.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        <Badge variant={log.success ? "default" : "destructive"}>
                          {log.success ? "Success" : "Failed"}
                        </Badge>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      No recent security activity
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}