import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Shield, Smartphone, AlertTriangle, CheckCircle, Award, Key } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface SecurityMetrics {
  overallScore: number;
  twoFactorEnabled: boolean;
  smsVerificationEnabled: boolean;
  lastSecurityReview: string;
  securityBadges: Array<{
    id: string;
    name: string;
    description: string;
    earned: boolean;
    earnedAt?: string;
  }>;
  recentActivity: Array<{
    id: string;
    type: string;
    description: string;
    timestamp: string;
    riskLevel: 'low' | 'medium' | 'high';
  }>;
}

export default function SecurityDashboard() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'overview' | 'badges' | 'activity'>('overview');

  const { data: securityMetrics, isLoading } = useQuery<SecurityMetrics>({
    queryKey: ["/api/security/metrics"],
  });

  const enable2FAMutation = useMutation({
    mutationFn: () => apiRequest("/api/security/2fa/enable", { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/security/metrics"] });
      toast({
        title: "Success",
        description: "Two-factor authentication enabled successfully",
      });
    },
  });

  const enableSMSMutation = useMutation({
    mutationFn: () => apiRequest("/api/security/sms/enable", { method: "POST" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/security/metrics"] });
      toast({
        title: "Success",
        description: "SMS verification enabled successfully",
      });
    },
  });

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600";
    if (score >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const getRiskBadgeColor = (level: string) => {
    switch (level) {
      case 'low': return "bg-green-100 text-green-800";
      case 'medium': return "bg-yellow-100 text-yellow-800";
      case 'high': return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading security dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Security Dashboard</h1>
        <p className="text-gray-600">Advanced security features and risk assessment</p>
      </div>

      {/* Security Score Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-lg">
              <Shield className="h-5 w-5 mr-2" />
              Security Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <div className={`text-4xl font-bold ${getScoreColor(securityMetrics?.overallScore || 0)}`}>
                {securityMetrics?.overallScore || 0}%
              </div>
              <Progress 
                value={securityMetrics?.overallScore || 0} 
                className="mt-4" 
              />
              <p className="text-sm text-gray-600 mt-2">Overall Security Rating</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-lg">
              <Smartphone className="h-5 w-5 mr-2" />
              Two-Factor Auth
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              {securityMetrics?.twoFactorEnabled ? (
                <div>
                  <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-2" />
                  <p className="text-green-600 font-semibold">Enabled</p>
                </div>
              ) : (
                <div>
                  <AlertTriangle className="h-12 w-12 text-red-600 mx-auto mb-2" />
                  <p className="text-red-600 font-semibold">Disabled</p>
                  <Button 
                    size="sm" 
                    className="mt-2"
                    onClick={() => enable2FAMutation.mutate()}
                    disabled={enable2FAMutation.isPending}
                  >
                    Enable 2FA
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center text-lg">
              <Key className="h-5 w-5 mr-2" />
              SMS Verification
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              {securityMetrics?.smsVerificationEnabled ? (
                <div>
                  <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-2" />
                  <p className="text-green-600 font-semibold">Enabled</p>
                </div>
              ) : (
                <div>
                  <AlertTriangle className="h-12 w-12 text-red-600 mx-auto mb-2" />
                  <p className="text-red-600 font-semibold">Disabled</p>
                  <Button 
                    size="sm" 
                    className="mt-2"
                    onClick={() => enableSMSMutation.mutate()}
                    disabled={enableSMSMutation.isPending}
                  >
                    Enable SMS
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 mb-6">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'badges', label: 'Security Badges' },
          { id: 'activity', label: 'Recent Activity' }
        ].map((tab) => (
          <Button
            key={tab.id}
            variant={activeTab === tab.id ? "default" : "ghost"}
            onClick={() => setActiveTab(tab.id as any)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <Card>
          <CardHeader>
            <CardTitle>Security Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Authentication Methods</h4>
                <ul className="space-y-2">
                  <li className="flex items-center">
                    <div className={`w-3 h-3 rounded-full mr-2 ${securityMetrics?.twoFactorEnabled ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    Two-Factor Authentication
                  </li>
                  <li className="flex items-center">
                    <div className={`w-3 h-3 rounded-full mr-2 ${securityMetrics?.smsVerificationEnabled ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    SMS Verification
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Last Security Review</h4>
                <p className="text-gray-600">{securityMetrics?.lastSecurityReview || 'Never'}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {activeTab === 'badges' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {securityMetrics?.securityBadges?.map((badge) => (
            <Card key={badge.id} className={badge.earned ? 'border-green-200' : 'border-gray-200'}>
              <CardContent className="p-4 text-center">
                <Award className={`h-12 w-12 mx-auto mb-2 ${badge.earned ? 'text-yellow-500' : 'text-gray-400'}`} />
                <h3 className="font-semibold text-gray-900">{badge.name}</h3>
                <p className="text-sm text-gray-600 mt-1">{badge.description}</p>
                {badge.earned && badge.earnedAt && (
                  <Badge className="mt-2" variant="outline">
                    Earned {new Date(badge.earnedAt).toLocaleDateString()}
                  </Badge>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'activity' && (
        <Card>
          <CardHeader>
            <CardTitle>Recent Security Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {securityMetrics?.recentActivity?.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className="h-5 w-5 text-gray-500" />
                    <div>
                      <p className="font-medium text-gray-900">{activity.description}</p>
                      <p className="text-sm text-gray-500">{new Date(activity.timestamp).toLocaleString()}</p>
                    </div>
                  </div>
                  <Badge className={getRiskBadgeColor(activity.riskLevel)}>
                    {activity.riskLevel.toUpperCase()}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}