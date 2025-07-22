import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Shield, Lock, Smartphone, Eye, AlertTriangle, CheckCircle, Clock, Key, Fingerprint, Globe, Activity, Settings } from "lucide-react";

interface SecurityEvent {
  id: string;
  type: 'login' | 'password_change' | 'device_added' | 'suspicious' | '2fa_enabled';
  description: string;
  timestamp: Date;
  location?: string;
  device?: string;
  severity: 'low' | 'medium' | 'high';
}

export default function SecurityDashboard() {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [smsAlertsEnabled, setSmsAlertsEnabled] = useState(true);
  const [emailAlertsEnabled, setEmailAlertsEnabled] = useState(true);
  const [loginAlertsEnabled, setLoginAlertsEnabled] = useState(true);

  const securityEvents: SecurityEvent[] = [
    {
      id: '1',
      type: 'login',
      description: 'Successful login from new device',
      timestamp: new Date(Date.now() - 300000), // 5 minutes ago
      location: 'New York, NY',
      device: 'Chrome on Windows',
      severity: 'medium'
    },
    {
      id: '2',
      type: 'password_change',
      description: 'Password updated successfully',
      timestamp: new Date(Date.now() - 86400000), // 1 day ago
      severity: 'low'
    },
    {
      id: '3',
      type: '2fa_enabled',
      description: 'Two-factor authentication enabled',
      timestamp: new Date(Date.now() - 172800000), // 2 days ago
      severity: 'low'
    }
  ];

  const securityScore = 87;
  
  const getEventIcon = (type: string) => {
    switch (type) {
      case 'login': return <Globe className="h-4 w-4 text-blue-600" />;
      case 'password_change': return <Key className="h-4 w-4 text-green-600" />;
      case 'device_added': return <Smartphone className="h-4 w-4 text-purple-600" />;
      case 'suspicious': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case '2fa_enabled': return <Shield className="h-4 w-4 text-green-600" />;
      default: return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Shield className="mr-3 h-8 w-8 text-blue-600" />
            Security Center
          </h1>
          <p className="text-gray-600 mt-2">Manage your account security and monitor protection status</p>
        </div>

        {/* Security Score Card */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">Security Score</CardTitle>
                <CardDescription>Your overall account protection level</CardDescription>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold text-green-600">{securityScore}</div>
                <div className="text-sm text-gray-600">Excellent</div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Progress value={securityScore} className="mb-4" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Strong Password</span>
              </div>
              <div className="flex items-center space-x-2">
                {twoFactorEnabled ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                )}
                <span>Two-Factor Authentication</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Device Recognition</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Account Monitoring</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
            <TabsTrigger value="activity">Activity Log</TabsTrigger>
            <TabsTrigger value="devices">Devices</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Quick Security Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Security Actions</CardTitle>
                  <CardDescription>Enhance your account protection</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Smartphone className="h-8 w-8 text-blue-600" />
                      <div>
                        <h4 className="font-medium">Two-Factor Authentication</h4>
                        <p className="text-sm text-gray-600">Add an extra layer of security</p>
                      </div>
                    </div>
                    {twoFactorEnabled ? (
                      <Badge className="bg-green-100 text-green-800">Enabled</Badge>
                    ) : (
                      <Button size="sm">Enable</Button>
                    )}
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Key className="h-8 w-8 text-purple-600" />
                      <div>
                        <h4 className="font-medium">Change Password</h4>
                        <p className="text-sm text-gray-600">Update your account password</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline">Update</Button>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Eye className="h-8 w-8 text-green-600" />
                      <div>
                        <h4 className="font-medium">Review Login Activity</h4>
                        <p className="text-sm text-gray-600">Check recent account access</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline">Review</Button>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Fingerprint className="h-8 w-8 text-orange-600" />
                      <div>
                        <h4 className="font-medium">Biometric Login</h4>
                        <p className="text-sm text-gray-600">Use fingerprint or face recognition</p>
                      </div>
                    </div>
                    <Button size="sm" variant="outline">Setup</Button>
                  </div>
                </CardContent>
              </Card>

              {/* Security Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Protection Status</CardTitle>
                  <CardDescription>Current security measures</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Lock className="h-5 w-5 text-green-600" />
                      <span>Account Locked Status</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Unlocked</Badge>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-5 w-5 text-blue-600" />
                      <span>Fraud Protection</span>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800">Active</Badge>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Globe className="h-5 w-5 text-purple-600" />
                      <span>Secure Connection</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">SSL Enabled</Badge>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Activity className="h-5 w-5 text-orange-600" />
                      <span>Real-time Monitoring</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Active</Badge>
                  </div>

                  <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-start space-x-2">
                      <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div>
                        <h4 className="font-medium text-blue-900">Security Tip</h4>
                        <p className="text-sm text-blue-700 mt-1">
                          Enable two-factor authentication to improve your security score by 15 points and better protect your account.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="settings">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Alert Preferences</CardTitle>
                  <CardDescription>Configure security notifications</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">SMS Security Alerts</h4>
                      <p className="text-sm text-gray-600">Receive text messages for suspicious activity</p>
                    </div>
                    <Switch checked={smsAlertsEnabled} onCheckedChange={setSmsAlertsEnabled} />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Email Security Alerts</h4>
                      <p className="text-sm text-gray-600">Get email notifications for security events</p>
                    </div>
                    <Switch checked={emailAlertsEnabled} onCheckedChange={setEmailAlertsEnabled} />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Login Notifications</h4>
                      <p className="text-sm text-gray-600">Alert when someone logs into your account</p>
                    </div>
                    <Switch checked={loginAlertsEnabled} onCheckedChange={setLoginAlertsEnabled} />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Two-Factor Authentication</h4>
                      <p className="text-sm text-gray-600">Require additional verification for login</p>
                    </div>
                    <Switch checked={twoFactorEnabled} onCheckedChange={setTwoFactorEnabled} />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Privacy Settings</CardTitle>
                  <CardDescription>Control your data and privacy preferences</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <h4 className="font-medium">Data Sharing</h4>
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" className="rounded" />
                        <span className="text-sm">Share anonymized usage data for service improvement</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" className="rounded" defaultChecked />
                        <span className="text-sm">Receive personalized security recommendations</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" className="rounded" />
                        <span className="text-sm">Allow third-party security analysis</span>
                      </label>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-medium">Account Visibility</h4>
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" className="rounded" defaultChecked />
                        <span className="text-sm">Show online status to contacts</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" className="rounded" />
                        <span className="text-sm">Allow profile discovery by email</span>
                      </label>
                    </div>
                  </div>

                  <Button className="w-full mt-6">Save Privacy Settings</Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="activity">
            <Card>
              <CardHeader>
                <CardTitle>Recent Security Activity</CardTitle>
                <CardDescription>Monitor your account security events</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {securityEvents.map((event) => (
                    <div key={event.id} className="flex items-start space-x-4 p-4 border rounded-lg">
                      {getEventIcon(event.type)}
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">{event.description}</h4>
                          <Badge className={getSeverityColor(event.severity)}>
                            {event.severity.toUpperCase()}
                          </Badge>
                        </div>
                        <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                          <span className="flex items-center">
                            <Clock className="mr-1 h-3 w-3" />
                            {event.timestamp.toLocaleString()}
                          </span>
                          {event.location && (
                            <span className="flex items-center">
                              <Globe className="mr-1 h-3 w-3" />
                              {event.location}
                            </span>
                          )}
                          {event.device && (
                            <span className="flex items-center">
                              <Smartphone className="mr-1 h-3 w-3" />
                              {event.device}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="devices">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Trusted Devices</CardTitle>
                    <CardDescription>Manage devices that can access your account</CardDescription>
                  </div>
                  <Button variant="outline">
                    <Settings className="mr-2 h-4 w-4" />
                    Manage All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Smartphone className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">iPhone 13 Pro</h4>
                        <p className="text-sm text-gray-600">Safari • Last active: 2 hours ago</p>
                        <p className="text-xs text-gray-500">New York, NY</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className="bg-green-100 text-green-800">Current</Badge>
                      <Button size="sm" variant="outline">Remove</Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                        <Globe className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">Windows PC</h4>
                        <p className="text-sm text-gray-600">Chrome • Last active: 1 day ago</p>
                        <p className="text-xs text-gray-500">New York, NY</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className="bg-gray-100 text-gray-800">Trusted</Badge>
                      <Button size="sm" variant="outline">Remove</Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg border-red-200 bg-red-50">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                        <AlertTriangle className="h-5 w-5 text-red-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">Unknown Device</h4>
                        <p className="text-sm text-gray-600">Chrome • Last active: 5 minutes ago</p>
                        <p className="text-xs text-gray-500">Moscow, Russia</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className="bg-red-100 text-red-800">Suspicious</Badge>
                      <Button size="sm" variant="destructive">Block</Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}