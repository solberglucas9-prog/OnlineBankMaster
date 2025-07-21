import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, Smartphone, Mail, MessageSquare, CreditCard, AlertTriangle, CheckCircle, Clock, Settings, Volume2, VolumeX, Eye, EyeOff } from "lucide-react";

interface Notification {
  id: string;
  type: 'transaction' | 'security' | 'account' | 'marketing' | 'system';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  priority: 'high' | 'medium' | 'low';
  channel: 'push' | 'email' | 'sms' | 'in-app';
  actionRequired: boolean;
}

interface NotificationSettings {
  push: boolean;
  email: boolean;
  sms: boolean;
  sound: boolean;
  vibration: boolean;
  quietHours: {
    enabled: boolean;
    start: string;
    end: string;
  };
}

export default function RealTimeNotifications() {
  const [activeTab, setActiveTab] = useState<'notifications' | 'settings' | 'preferences'>('notifications');
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'transaction',
      title: 'Transaction Alert',
      message: 'Purchase of $247.89 at Amazon.com',
      timestamp: new Date(Date.now() - 300000),
      read: false,
      priority: 'medium',
      channel: 'push',
      actionRequired: false
    },
    {
      id: '2',
      type: 'security',
      title: 'Security Alert',
      message: 'New device login detected from Chrome on Windows',
      timestamp: new Date(Date.now() - 1800000),
      read: false,
      priority: 'high',
      channel: 'push',
      actionRequired: true
    },
    {
      id: '3',
      type: 'account',
      title: 'Low Balance Warning',
      message: 'Your checking account balance is below $100',
      timestamp: new Date(Date.now() - 3600000),
      read: true,
      priority: 'medium',
      channel: 'email',
      actionRequired: false
    },
    {
      id: '4',
      type: 'system',
      title: 'Scheduled Maintenance',
      message: 'Online banking will be unavailable on Sunday 2:00-4:00 AM',
      timestamp: new Date(Date.now() - 7200000),
      read: true,
      priority: 'low',
      channel: 'email',
      actionRequired: false
    }
  ]);

  const [settings, setSettings] = useState<NotificationSettings>({
    push: true,
    email: true,
    sms: true,
    sound: true,
    vibration: true,
    quietHours: {
      enabled: true,
      start: '22:00',
      end: '07:00'
    }
  });

  const [categorySettings, setCategorySettings] = useState({
    transactions: {
      push: true,
      email: false,
      sms: true,
      threshold: 100
    },
    security: {
      push: true,
      email: true,
      sms: true,
      threshold: 0
    },
    account: {
      push: true,
      email: true,
      sms: false,
      threshold: 0
    },
    marketing: {
      push: false,
      email: true,
      sms: false,
      threshold: 0
    },
    system: {
      push: true,
      email: true,
      sms: false,
      threshold: 0
    }
  });

  const unreadCount = notifications.filter(n => !n.read).length;
  const priorityCount = notifications.filter(n => n.priority === 'high' && !n.read).length;

  useEffect(() => {
    // Simulate real-time notifications
    const interval = setInterval(() => {
      const randomNotification: Notification = {
        id: Date.now().toString(),
        type: ['transaction', 'security', 'account'][Math.floor(Math.random() * 3)] as any,
        title: 'New Transaction',
        message: `Purchase of $${(Math.random() * 500).toFixed(2)} detected`,
        timestamp: new Date(),
        read: false,
        priority: 'medium',
        channel: 'push',
        actionRequired: false
      };
      
      if (Math.random() > 0.7) { // 30% chance of new notification
        setNotifications(prev => [randomNotification, ...prev].slice(0, 20));
      }
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'transaction': return <CreditCard className="h-4 w-4 text-blue-600" />;
      case 'security': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'account': return <Bell className="h-4 w-4 text-green-600" />;
      case 'marketing': return <MessageSquare className="h-4 w-4 text-purple-600" />;
      case 'system': return <Settings className="h-4 w-4 text-gray-600" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'push': return <Smartphone className="h-3 w-3" />;
      case 'email': return <Mail className="h-3 w-3" />;
      case 'sms': return <MessageSquare className="h-3 w-3" />;
      default: return <Bell className="h-3 w-3" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <Bell className="mr-3 h-8 w-8 text-blue-600" />
                Real-time Notifications
                {unreadCount > 0 && (
                  <Badge variant="destructive" className="ml-3">
                    {unreadCount} new
                  </Badge>
                )}
              </h1>
              <p className="text-gray-600 mt-2">Stay updated with instant alerts and notifications</p>
            </div>
            <div className="flex space-x-2">
              {unreadCount > 0 && (
                <Button variant="outline" onClick={markAllAsRead}>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Mark All Read
                </Button>
              )}
              <Button variant="outline">
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Unread</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{unreadCount}</div>
              <p className="text-sm text-gray-600">New notifications</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Priority</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{priorityCount}</div>
              <p className="text-sm text-gray-600">High priority alerts</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Today</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {notifications.filter(n => n.timestamp.toDateString() === new Date().toDateString()).length}
              </div>
              <p className="text-sm text-gray-600">Notifications today</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Active Channels</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {Object.values(settings).filter(Boolean).length}
              </div>
              <p className="text-sm text-gray-600">Notification methods</p>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="notifications">
              Notifications
              {unreadCount > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {unreadCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
            <TabsTrigger value="preferences">Preferences</TabsTrigger>
          </TabsList>

          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Recent Notifications</CardTitle>
                  <div className="flex space-x-2">
                    <Button size="sm" variant="outline">
                      Filter
                    </Button>
                    <Button size="sm" variant="outline">
                      Export
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {notifications.map((notification) => (
                    <div 
                      key={notification.id} 
                      className={`p-4 border rounded-lg transition-colors hover:bg-gray-50 ${
                        !notification.read ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-200'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3 flex-1">
                          {getNotificationIcon(notification.type)}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-1">
                              <h4 className="font-medium text-sm">{notification.title}</h4>
                              <Badge className={getPriorityColor(notification.priority)}>
                                {notification.priority}
                              </Badge>
                              {!notification.read && (
                                <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{notification.message}</p>
                            <div className="flex items-center space-x-4 text-xs text-gray-500">
                              <span className="flex items-center">
                                <Clock className="mr-1 h-3 w-3" />
                                {notification.timestamp.toLocaleString()}
                              </span>
                              <span className="flex items-center">
                                {getChannelIcon(notification.channel)}
                                <span className="ml-1 capitalize">{notification.channel}</span>
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex space-x-2 ml-4">
                          {notification.actionRequired && (
                            <Button size="sm" variant="outline">
                              Take Action
                            </Button>
                          )}
                          {!notification.read && (
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => markAsRead(notification.id)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          )}
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => deleteNotification(notification.id)}
                          >
                            ×
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Notification Methods</CardTitle>
                  <CardDescription>Choose how you receive notifications</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Smartphone className="h-5 w-5 text-blue-600" />
                      <div>
                        <h4 className="font-medium">Push Notifications</h4>
                        <p className="text-sm text-gray-600">Instant alerts on your devices</p>
                      </div>
                    </div>
                    <Switch 
                      checked={settings.push} 
                      onCheckedChange={(checked) => setSettings(prev => ({ ...prev, push: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Mail className="h-5 w-5 text-green-600" />
                      <div>
                        <h4 className="font-medium">Email Notifications</h4>
                        <p className="text-sm text-gray-600">Detailed alerts via email</p>
                      </div>
                    </div>
                    <Switch 
                      checked={settings.email} 
                      onCheckedChange={(checked) => setSettings(prev => ({ ...prev, email: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <MessageSquare className="h-5 w-5 text-purple-600" />
                      <div>
                        <h4 className="font-medium">SMS Alerts</h4>
                        <p className="text-sm text-gray-600">Critical alerts via text message</p>
                      </div>
                    </div>
                    <Switch 
                      checked={settings.sms} 
                      onCheckedChange={(checked) => setSettings(prev => ({ ...prev, sms: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {settings.sound ? <Volume2 className="h-5 w-5 text-orange-600" /> : <VolumeX className="h-5 w-5 text-gray-400" />}
                      <div>
                        <h4 className="font-medium">Sound Alerts</h4>
                        <p className="text-sm text-gray-600">Audio notifications</p>
                      </div>
                    </div>
                    <Switch 
                      checked={settings.sound} 
                      onCheckedChange={(checked) => setSettings(prev => ({ ...prev, sound: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Smartphone className="h-5 w-5 text-red-600" />
                      <div>
                        <h4 className="font-medium">Vibration</h4>
                        <p className="text-sm text-gray-600">Haptic feedback for alerts</p>
                      </div>
                    </div>
                    <Switch 
                      checked={settings.vibration} 
                      onCheckedChange={(checked) => setSettings(prev => ({ ...prev, vibration: checked }))}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quiet Hours</CardTitle>
                  <CardDescription>Set periods when notifications are silenced</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Enable Quiet Hours</h4>
                      <p className="text-sm text-gray-600">Silence notifications during specified times</p>
                    </div>
                    <Switch 
                      checked={settings.quietHours.enabled} 
                      onCheckedChange={(checked) => setSettings(prev => ({ 
                        ...prev, 
                        quietHours: { ...prev.quietHours, enabled: checked }
                      }))}
                    />
                  </div>

                  {settings.quietHours.enabled && (
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium mb-1">Start Time</label>
                        <input 
                          type="time" 
                          value={settings.quietHours.start}
                          onChange={(e) => setSettings(prev => ({ 
                            ...prev, 
                            quietHours: { ...prev.quietHours, start: e.target.value }
                          }))}
                          className="w-full p-2 border rounded-md"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-1">End Time</label>
                        <input 
                          type="time" 
                          value={settings.quietHours.end}
                          onChange={(e) => setSettings(prev => ({ 
                            ...prev, 
                            quietHours: { ...prev.quietHours, end: e.target.value }
                          }))}
                          className="w-full p-2 border rounded-md"
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="preferences">
            <div className="space-y-6">
              {Object.entries(categorySettings).map(([category, settings]) => (
                <Card key={category}>
                  <CardHeader>
                    <div className="flex items-center space-x-3">
                      {getNotificationIcon(category)}
                      <div>
                        <CardTitle className="capitalize">{category} Notifications</CardTitle>
                        <CardDescription>Configure {category} notification preferences</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Push</span>
                        <Switch 
                          checked={settings.push}
                          onCheckedChange={(checked) => setCategorySettings(prev => ({
                            ...prev,
                            [category]: { ...prev[category as keyof typeof prev], push: checked }
                          }))}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Email</span>
                        <Switch 
                          checked={settings.email}
                          onCheckedChange={(checked) => setCategorySettings(prev => ({
                            ...prev,
                            [category]: { ...prev[category as keyof typeof prev], email: checked }
                          }))}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">SMS</span>
                        <Switch 
                          checked={settings.sms}
                          onCheckedChange={(checked) => setCategorySettings(prev => ({
                            ...prev,
                            [category]: { ...prev[category as keyof typeof prev], sms: checked }
                          }))}
                        />
                      </div>
                      {category === 'transactions' && (
                        <div>
                          <label className="block text-sm font-medium mb-1">Amount Threshold</label>
                          <input 
                            type="number" 
                            value={settings.threshold}
                            onChange={(e) => setCategorySettings(prev => ({
                              ...prev,
                              [category]: { ...prev[category as keyof typeof prev], threshold: Number(e.target.value) }
                            }))}
                            className="w-full p-2 border rounded-md"
                            placeholder="$0"
                          />
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}