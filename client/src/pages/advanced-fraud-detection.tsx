import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";
import { Shield, AlertTriangle, CheckCircle, Eye, Lock, Globe, Smartphone, CreditCard, MapPin, Clock, TrendingUp, Activity } from "lucide-react";

interface SecurityAlert {
  id: string;
  type: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  timestamp: Date;
  location?: string;
  deviceType?: string;
  resolved: boolean;
  riskScore: number;
}

interface FraudPattern {
  id: string;
  pattern: string;
  description: string;
  risk: 'high' | 'medium' | 'low';
  detectionCount: number;
  lastDetected: Date;
}

export default function AdvancedFraudDetection() {
  const [activeTab, setActiveTab] = useState<'overview' | 'alerts' | 'settings' | 'patterns'>('overview');
  const [realTimeMonitoring, setRealTimeMonitoring] = useState(true);
  const [locationAlerts, setLocationAlerts] = useState(true);
  const [deviceAlerts, setDeviceAlerts] = useState(true);
  const [velocityChecks, setVelocityChecks] = useState(true);

  const securityAlerts: SecurityAlert[] = [
    {
      id: '1',
      type: 'critical',
      title: 'Suspicious Login Attempt',
      description: 'Login attempt from unknown device in Moscow, Russia',
      timestamp: new Date(Date.now() - 300000), // 5 minutes ago
      location: 'Moscow, Russia',
      deviceType: 'Desktop - Windows',
      resolved: false,
      riskScore: 95
    },
    {
      id: '2',
      type: 'high',
      title: 'Unusual Transaction Pattern',
      description: 'Multiple small transactions followed by large withdrawal',
      timestamp: new Date(Date.now() - 1800000), // 30 minutes ago
      resolved: false,
      riskScore: 82
    },
    {
      id: '3',
      type: 'medium',
      title: 'New Device Access',
      description: 'Account accessed from new iPhone device',
      timestamp: new Date(Date.now() - 3600000), // 1 hour ago
      location: 'New York, NY',
      deviceType: 'Mobile - iOS',
      resolved: true,
      riskScore: 45
    },
    {
      id: '4',
      type: 'high',
      title: 'Velocity Alert',
      description: 'High transaction velocity detected - 8 transactions in 10 minutes',
      timestamp: new Date(Date.now() - 7200000), // 2 hours ago
      resolved: false,
      riskScore: 78
    }
  ];

  const fraudPatterns: FraudPattern[] = [
    {
      id: '1',
      pattern: 'Geographic Velocity',
      description: 'Transactions in different countries within short timeframe',
      risk: 'high',
      detectionCount: 156,
      lastDetected: new Date(Date.now() - 300000)
    },
    {
      id: '2',
      pattern: 'Card Testing',
      description: 'Multiple small amount transactions to test card validity',
      risk: 'high',
      detectionCount: 89,
      lastDetected: new Date(Date.now() - 1800000)
    },
    {
      id: '3',
      pattern: 'Account Takeover',
      description: 'Sudden change in spending patterns after login anomaly',
      risk: 'critical',
      detectionCount: 34,
      lastDetected: new Date(Date.now() - 900000)
    },
    {
      id: '4',
      pattern: 'Synthetic Identity',
      description: 'Profile inconsistencies suggesting fake identity',
      risk: 'medium',
      detectionCount: 67,
      lastDetected: new Date(Date.now() - 5400000)
    }
  ];

  const getAlertColor = (type: string) => {
    switch (type) {
      case 'critical': return 'border-red-500 bg-red-50';
      case 'high': return 'border-orange-500 bg-orange-50';
      case 'medium': return 'border-yellow-500 bg-yellow-50';
      case 'low': return 'border-blue-500 bg-blue-50';
      default: return 'border-gray-500 bg-gray-50';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical': return <AlertTriangle className="h-5 w-5 text-red-600" />;
      case 'high': return <AlertTriangle className="h-5 w-5 text-orange-600" />;
      case 'medium': return <Eye className="h-5 w-5 text-yellow-600" />;
      case 'low': return <CheckCircle className="h-5 w-5 text-blue-600" />;
      default: return <Shield className="h-5 w-5 text-gray-600" />;
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const criticalAlerts = securityAlerts.filter(alert => alert.type === 'critical' && !alert.resolved);
  const highAlerts = securityAlerts.filter(alert => alert.type === 'high' && !alert.resolved);
  const totalUnresolved = securityAlerts.filter(alert => !alert.resolved).length;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Shield className="mr-3 h-8 w-8 text-blue-600" />
            Advanced Fraud Detection
          </h1>
          <p className="text-gray-600 mt-2">AI-powered fraud prevention and security monitoring</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center">
                <AlertTriangle className="mr-2 h-5 w-5 text-red-600" />
                Critical Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{criticalAlerts.length}</div>
              <p className="text-sm text-gray-600">Require immediate attention</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center">
                <Eye className="mr-2 h-5 w-5 text-orange-600" />
                High Risk
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{highAlerts.length}</div>
              <p className="text-sm text-gray-600">Under investigation</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center">
                <Activity className="mr-2 h-5 w-5 text-green-600" />
                Protected Today
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">1,247</div>
              <p className="text-sm text-gray-600">Transactions monitored</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center">
                <TrendingUp className="mr-2 h-5 w-5 text-blue-600" />
                Detection Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">99.7%</div>
              <p className="text-sm text-gray-600">Accuracy this month</p>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="alerts">
              Active Alerts
              {totalUnresolved > 0 && (
                <Badge variant="destructive" className="ml-2 text-xs">
                  {totalUnresolved}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="patterns">Fraud Patterns</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Security Score */}
              <Card>
                <CardHeader>
                  <CardTitle>Security Score</CardTitle>
                  <CardDescription>Overall account protection level</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center mb-4">
                    <div className="text-4xl font-bold text-green-600">92</div>
                    <div className="text-sm text-gray-600">Excellent Protection</div>
                  </div>
                  <Progress value={92} className="mb-4" />
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Multi-factor Authentication</span>
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <div className="flex justify-between">
                      <span>Device Recognition</span>
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <div className="flex justify-between">
                      <span>Behavioral Analysis</span>
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <div className="flex justify-between">
                      <span>Transaction Monitoring</span>
                      <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Security Events</CardTitle>
                  <CardDescription>Latest fraud detection activity</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {securityAlerts.slice(0, 4).map((alert) => (
                    <div key={alert.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                      {getAlertIcon(alert.type)}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-sm">{alert.title}</p>
                          <Badge className={getRiskColor(alert.type)}>
                            {alert.type.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{alert.description}</p>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                          <span className="flex items-center">
                            <Clock className="mr-1 h-3 w-3" />
                            {alert.timestamp.toLocaleTimeString()}
                          </span>
                          {alert.location && (
                            <span className="flex items-center">
                              <MapPin className="mr-1 h-3 w-3" />
                              {alert.location}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Fraud Prevention Stats */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Fraud Prevention Statistics</CardTitle>
                  <CardDescription>Last 30 days performance metrics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">$2.3M</div>
                      <div className="text-sm text-gray-600">Fraud Prevented</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">234</div>
                      <div className="text-sm text-gray-600">Attacks Blocked</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">0.03%</div>
                      <div className="text-sm text-gray-600">False Positive Rate</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">156ms</div>
                      <div className="text-sm text-gray-600">Avg Response Time</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="alerts">
            <div className="space-y-4">
              {securityAlerts.map((alert) => (
                <Card key={alert.id} className={`border-l-4 ${getAlertColor(alert.type)}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        {getAlertIcon(alert.type)}
                        <div>
                          <CardTitle className="text-lg">{alert.title}</CardTitle>
                          <div className="flex items-center space-x-3 mt-2">
                            <Badge className={getRiskColor(alert.type)}>
                              {alert.type.toUpperCase()}
                            </Badge>
                            <span className="text-sm text-gray-600">
                              Risk Score: {alert.riskScore}/100
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        {!alert.resolved && (
                          <>
                            <Button size="sm" variant="outline">
                              Investigate
                            </Button>
                            <Button size="sm" variant="destructive">
                              Block
                            </Button>
                          </>
                        )}
                        {alert.resolved && (
                          <Badge variant="secondary">Resolved</Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">{alert.description}</p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Timestamp:</span>
                        <p className="text-gray-600">{alert.timestamp.toLocaleString()}</p>
                      </div>
                      {alert.location && (
                        <div>
                          <span className="font-medium">Location:</span>
                          <p className="text-gray-600">{alert.location}</p>
                        </div>
                      )}
                      {alert.deviceType && (
                        <div>
                          <span className="font-medium">Device:</span>
                          <p className="text-gray-600">{alert.deviceType}</p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="patterns">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {fraudPatterns.map((pattern) => (
                <Card key={pattern.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{pattern.pattern}</CardTitle>
                        <Badge className={`mt-2 ${getRiskColor(pattern.risk)}`}>
                          {pattern.risk.toUpperCase()} RISK
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-blue-600">{pattern.detectionCount}</div>
                        <div className="text-sm text-gray-600">detections</div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-4">{pattern.description}</p>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Last Detection:</span>
                        <span className="font-medium">{pattern.lastDetected.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Detection Rate:</span>
                        <span className="font-medium">
                          {((pattern.detectionCount / 1000) * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                    <Button className="w-full mt-4" variant="outline">
                      View Pattern Details
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="settings">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Monitoring Settings</CardTitle>
                  <CardDescription>Configure fraud detection parameters</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Real-time Monitoring</h4>
                      <p className="text-sm text-gray-600">Monitor transactions in real-time</p>
                    </div>
                    <Switch checked={realTimeMonitoring} onCheckedChange={setRealTimeMonitoring} />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Location-based Alerts</h4>
                      <p className="text-sm text-gray-600">Alert on unusual location patterns</p>
                    </div>
                    <Switch checked={locationAlerts} onCheckedChange={setLocationAlerts} />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Device Recognition</h4>
                      <p className="text-sm text-gray-600">Flag access from new devices</p>
                    </div>
                    <Switch checked={deviceAlerts} onCheckedChange={setDeviceAlerts} />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Velocity Checks</h4>
                      <p className="text-sm text-gray-600">Monitor transaction frequency</p>
                    </div>
                    <Switch checked={velocityChecks} onCheckedChange={setVelocityChecks} />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Alert Preferences</CardTitle>
                  <CardDescription>Choose how you receive fraud alerts</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <h4 className="font-medium">Notification Methods:</h4>
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" className="rounded" defaultChecked />
                        <span className="text-sm">Email notifications</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" className="rounded" defaultChecked />
                        <span className="text-sm">SMS alerts</span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input type="checkbox" className="rounded" />
                        <span className="text-sm">Push notifications</span>
                      </label>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h4 className="font-medium">Alert Sensitivity:</h4>
                    <select className="w-full p-2 border rounded-md">
                      <option value="high">High (More alerts, fewer false negatives)</option>
                      <option value="medium" selected>Medium (Balanced)</option>
                      <option value="low">Low (Fewer alerts, higher accuracy)</option>
                    </select>
                  </div>

                  <Button className="w-full">Save Preferences</Button>
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Advanced Protection Features</CardTitle>
                  <CardDescription>Enhanced security measures for maximum protection</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Lock className="h-5 w-5 text-blue-600" />
                        <h4 className="font-medium">Behavioral Biometrics</h4>
                      </div>
                      <p className="text-sm text-gray-600">
                        Analyzes typing patterns, mouse movements, and device interaction to identify users.
                      </p>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Globe className="h-5 w-5 text-green-600" />
                        <h4 className="font-medium">Machine Learning</h4>
                      </div>
                      <p className="text-sm text-gray-600">
                        AI models continuously learn from transaction patterns to improve detection accuracy.
                      </p>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <Smartphone className="h-5 w-5 text-purple-600" />
                        <h4 className="font-medium">Device Fingerprinting</h4>
                      </div>
                      <p className="text-sm text-gray-600">
                        Creates unique device signatures to identify and track suspicious devices.
                      </p>
                    </div>
                    
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center space-x-2 mb-2">
                        <CreditCard className="h-5 w-5 text-orange-600" />
                        <h4 className="font-medium">Transaction Scoring</h4>
                      </div>
                      <p className="text-sm text-gray-600">
                        Each transaction receives a real-time risk score based on multiple factors.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}