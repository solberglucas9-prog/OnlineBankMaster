import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Navigation } from "@/components/layout/navigation";
import { MobileBottomNav } from "@/components/mobile/mobile-bottom-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Share2, 
  Target, 
  Award, 
  TrendingUp,
  Twitter,
  Facebook,
  Instagram,
  Linkedin,
  Link,
  Download,
  Eye,
  EyeOff,
  Sparkles,
  Trophy,
  CheckCircle,
  Calendar,
  DollarSign,
  PiggyBank,
  CreditCard,
  Home,
  Car,
  GraduationCap
} from "lucide-react";

interface Goal {
  id: number;
  title: string;
  description: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  category: 'emergency' | 'vacation' | 'home' | 'car' | 'education' | 'retirement' | 'other';
  isCompleted: boolean;
  completedAt?: string;
  isPublic: boolean;
}

interface Achievement {
  id: number;
  title: string;
  description: string;
  category: string;
  unlockedAt: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
}

export default function SocialSharing() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [selectedAchievement, setSelectedAchievement] = useState<Achievement | null>(null);
  const [customMessage, setCustomMessage] = useState("");
  const [shareType, setShareType] = useState<'goal' | 'achievement'>('goal');
  const [privacy, setPrivacy] = useState<'public' | 'friends' | 'private'>('friends');

  // Mock data - replace with real API calls
  const mockGoals: Goal[] = [
    {
      id: 1,
      title: "Emergency Fund",
      description: "Build a safety net for unexpected expenses",
      targetAmount: 10000,
      currentAmount: 7500,
      targetDate: "2024-12-31",
      category: "emergency",
      isCompleted: false,
      isPublic: true
    },
    {
      id: 2,
      title: "Dream Vacation to Japan",
      description: "Save for a 2-week trip to Japan",
      targetAmount: 5000,
      currentAmount: 5000,
      targetDate: "2024-06-01",
      category: "vacation",
      isCompleted: true,
      completedAt: "2024-05-15",
      isPublic: true
    },
    {
      id: 3,
      title: "New Car Down Payment",
      description: "Save for a reliable car",
      targetAmount: 15000,
      currentAmount: 12000,
      targetDate: "2024-10-01",
      category: "car",
      isCompleted: false,
      isPublic: false
    }
  ];

  const mockAchievements: Achievement[] = [
    {
      id: 1,
      title: "First Milestone",
      description: "Reached your first $1,000 savings goal",
      category: "savings",
      unlockedAt: "2024-01-15",
      icon: "🎯",
      rarity: "common"
    },
    {
      id: 2,
      title: "Budget Master",
      description: "Stayed under budget for 3 consecutive months",
      category: "budgeting",
      unlockedAt: "2024-03-01",
      icon: "📊",
      rarity: "rare"
    },
    {
      id: 3,
      title: "Investment Rookie",
      description: "Made your first investment",
      category: "investing",
      unlockedAt: "2024-02-10",
      icon: "📈",
      rarity: "epic"
    },
    {
      id: 4,
      title: "Debt Destroyer",
      description: "Paid off a major debt",
      category: "debt",
      unlockedAt: "2024-04-20",
      icon: "⚔️",
      rarity: "legendary"
    }
  ];

  const { data: goals = mockGoals } = useQuery({
    queryKey: ["/api/goals"],
    enabled: !!user,
  });

  const { data: achievements = mockAchievements } = useQuery({
    queryKey: ["/api/achievements"],
    enabled: !!user,
  });

  const shareGoalMutation = useMutation({
    mutationFn: async (data: {
      goalId: number;
      platform: string;
      message: string;
      privacy: string;
    }) => {
      return await apiRequest("/api/social/share-goal", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({
        title: "Goal Shared Successfully!",
        description: "Your achievement has been shared with your network.",
      });
    },
  });

  const shareAchievementMutation = useMutation({
    mutationFn: async (data: {
      achievementId: number;
      platform: string;
      message: string;
      privacy: string;
    }) => {
      return await apiRequest("/api/social/share-achievement", {
        method: "POST",
      body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({
        title: "Achievement Shared Successfully!",
        description: "Your achievement has been shared with your network.",
      });
    },
  });

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, any> = {
      emergency: PiggyBank,
      vacation: Target,
      home: Home,
      car: Car,
      education: GraduationCap,
      retirement: Award,
      other: Target
    };
    return icons[category] || Target;
  };

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'common': return 'text-gray-600 bg-gray-100';
      case 'rare': return 'text-blue-600 bg-blue-100';
      case 'epic': return 'text-purple-600 bg-purple-100';
      case 'legendary': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const generateShareText = () => {
    if (shareType === 'goal' && selectedGoal) {
      if (selectedGoal.isCompleted) {
        return `🎉 Just achieved my goal: "${selectedGoal.title}"! Saved $${selectedGoal.targetAmount.toLocaleString()} through Capital Bankers. ${customMessage} #FinancialGoals #MoneyGoals #Savings`;
      } else {
        const progress = Math.round((selectedGoal.currentAmount / selectedGoal.targetAmount) * 100);
        return `💪 Making progress on my goal: "${selectedGoal.title}"! ${progress}% complete (${selectedGoal.currentAmount.toLocaleString()}/${selectedGoal.targetAmount.toLocaleString()}) with Capital Bankers. ${customMessage} #FinancialGoals #MoneyGoals #Progress`;
      }
    } else if (shareType === 'achievement' && selectedAchievement) {
      return `🏆 Unlocked the "${selectedAchievement.title}" achievement! ${selectedAchievement.description} ${customMessage} #FinancialWellness #MoneyMilestone #Achievement`;
    }
    return "";
  };

  const handleShare = (platform: string) => {
    const shareText = generateShareText();
    const url = window.location.origin;
    
    if (shareType === 'goal' && selectedGoal) {
      shareGoalMutation.mutate({
        goalId: selectedGoal.id,
        platform,
        message: shareText,
        privacy
      });
    } else if (shareType === 'achievement' && selectedAchievement) {
      shareAchievementMutation.mutate({
        achievementId: selectedAchievement.id,
        platform,
        message: shareText,
        privacy
      });
    }

    // Open platform-specific share dialog
    switch (platform) {
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(url)}`);
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(shareText)}`);
        break;
      case 'linkedin':
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}&summary=${encodeURIComponent(shareText)}`);
        break;
      case 'copy':
        navigator.clipboard.writeText(`${shareText} ${url}`);
        toast({ title: "Link copied to clipboard!" });
        break;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Share Your Success</h1>
          <p className="text-gray-600">Celebrate your financial achievements with your network</p>
        </div>

        {/* Share Type Selection */}
        <div className="flex justify-center mb-8">
          <div className="bg-white p-1 rounded-lg border">
            <button
              onClick={() => setShareType('goal')}
              className={`px-6 py-2 rounded-md font-medium transition-all ${
                shareType === 'goal' 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Share Goals
            </button>
            <button
              onClick={() => setShareType('achievement')}
              className={`px-6 py-2 rounded-md font-medium transition-all ${
                shareType === 'achievement' 
                  ? 'bg-blue-600 text-white' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Share Achievements
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Selection */}
          <div className="space-y-6">
            {shareType === 'goal' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="h-5 w-5" />
                    <span>Select a Goal to Share</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {goals.map((goal) => {
                    const progress = (goal.currentAmount / goal.targetAmount) * 100;
                    const CategoryIcon = getCategoryIcon(goal.category);
                    
                    return (
                      <motion.div
                        key={goal.id}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedGoal?.id === goal.id 
                            ? 'border-blue-500 bg-blue-50' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setSelectedGoal(goal)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <CategoryIcon className="h-6 w-6 text-blue-600" />
                            <div>
                              <h3 className="font-medium text-gray-900">{goal.title}</h3>
                              <p className="text-sm text-gray-600">{goal.description}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {goal.isCompleted && (
                              <Badge className="bg-green-100 text-green-800">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Complete
                              </Badge>
                            )}
                            {goal.isPublic ? (
                              <Eye className="h-4 w-4 text-gray-400" />
                            ) : (
                              <EyeOff className="h-4 w-4 text-gray-400" />
                            )}
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>${goal.currentAmount.toLocaleString()}</span>
                            <span>${goal.targetAmount.toLocaleString()}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <motion.div
                              className="bg-blue-600 h-2 rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(progress, 100)}%` }}
                              transition={{ duration: 1, ease: "easeOut" }}
                            />
                          </div>
                          <div className="flex justify-between text-xs text-gray-500">
                            <span>{Math.round(progress)}% complete</span>
                            <span>Due: {new Date(goal.targetDate).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </CardContent>
              </Card>
            )}

            {shareType === 'achievement' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Award className="h-5 w-5" />
                    <span>Select an Achievement to Share</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {achievements.map((achievement) => (
                    <motion.div
                      key={achievement.id}
                      className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                        selectedAchievement?.id === achievement.id 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedAchievement(achievement)}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="text-3xl">{achievement.icon}</div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <h3 className="font-medium text-gray-900">{achievement.title}</h3>
                            <Badge className={getRarityColor(achievement.rarity)}>
                              {achievement.rarity}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{achievement.description}</p>
                          <div className="flex items-center text-xs text-gray-500">
                            <Calendar className="h-3 w-3 mr-1" />
                            Unlocked {new Date(achievement.unlockedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Share Options */}
          <div className="space-y-6">
            <AnimatePresence>
              {(selectedGoal || selectedAchievement) && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center space-x-2">
                        <Share2 className="h-5 w-5" />
                        <span>Customize Your Share</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {/* Privacy Settings */}
                      <div>
                        <Label htmlFor="privacy">Privacy Level</Label>
                        <Select value={privacy} onValueChange={(value: any) => setPrivacy(value)}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="public">Public - Everyone can see</SelectItem>
                            <SelectItem value="friends">Friends Only</SelectItem>
                            <SelectItem value="private">Private - Just for tracking</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Custom Message */}
                      <div>
                        <Label htmlFor="message">Add a Personal Message (Optional)</Label>
                        <Textarea
                          id="message"
                          placeholder="Add your thoughts, tips, or motivation..."
                          value={customMessage}
                          onChange={(e) => setCustomMessage(e.target.value)}
                          rows={3}
                        />
                      </div>

                      {/* Preview */}
                      <div>
                        <Label>Preview</Label>
                        <div className="p-4 bg-gray-50 rounded-lg border">
                          <p className="text-sm whitespace-pre-wrap">{generateShareText()}</p>
                        </div>
                      </div>

                      {/* Share Buttons */}
                      <div className="space-y-3">
                        <Label>Share to Platform</Label>
                        <div className="grid grid-cols-2 gap-3">
                          <Button
                            onClick={() => handleShare('twitter')}
                            className="flex items-center space-x-2 bg-blue-500 hover:bg-blue-600"
                            disabled={shareGoalMutation.isPending || shareAchievementMutation.isPending}
                          >
                            <Twitter className="h-4 w-4" />
                            <span>Twitter</span>
                          </Button>
                          
                          <Button
                            onClick={() => handleShare('facebook')}
                            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700"
                            disabled={shareGoalMutation.isPending || shareAchievementMutation.isPending}
                          >
                            <Facebook className="h-4 w-4" />
                            <span>Facebook</span>
                          </Button>
                          
                          <Button
                            onClick={() => handleShare('linkedin')}
                            className="flex items-center space-x-2 bg-blue-700 hover:bg-blue-800"
                            disabled={shareGoalMutation.isPending || shareAchievementMutation.isPending}
                          >
                            <Linkedin className="h-4 w-4" />
                            <span>LinkedIn</span>
                          </Button>
                          
                          <Button
                            onClick={() => handleShare('copy')}
                            variant="outline"
                            className="flex items-center space-x-2"
                            disabled={shareGoalMutation.isPending || shareAchievementMutation.isPending}
                          >
                            <Link className="h-4 w-4" />
                            <span>Copy Link</span>
                          </Button>
                        </div>
                      </div>

                      {/* Download Image */}
                      <Button
                        variant="outline"
                        className="w-full flex items-center justify-center space-x-2"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download as Image</span>
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Tips Card */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Sparkles className="h-5 w-5 text-yellow-500" />
                  <span>Sharing Tips</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <p className="text-sm text-gray-600">
                    Share completed goals to inspire others and celebrate your success
                  </p>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <p className="text-sm text-gray-600">
                    Include personal tips or lessons learned in your message
                  </p>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <p className="text-sm text-gray-600">
                    Use privacy settings to control who sees your financial information
                  </p>
                </div>
                <div className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                  <p className="text-sm text-gray-600">
                    Sharing progress can help keep you accountable to your goals
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      
      <MobileBottomNav />
    </div>
  );
}