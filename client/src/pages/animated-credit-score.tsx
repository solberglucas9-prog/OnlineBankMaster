import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Navigation } from "@/components/layout/navigation";
import { MobileBottomNav } from "@/components/mobile/mobile-bottom-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { TrendingUp, TrendingDown, Award, Target, Zap, CheckCircle, AlertTriangle, Star } from "lucide-react";

interface CreditScoreData {
  currentScore: number;
  previousScore: number;
  factors: {
    paymentHistory: number;
    creditUtilization: number;
    creditAge: number;
    creditMix: number;
    newCredit: number;
  };
  recommendations: Array<{
    title: string;
    impact: number;
    description: string;
    type: 'positive' | 'warning' | 'neutral';
  }>;
  achievements: Array<{
    title: string;
    description: string;
    unlocked: boolean;
    icon: string;
  }>;
}

export default function AnimatedCreditScore() {
  const { user } = useAuth();
  const [animatedScore, setAnimatedScore] = useState(0);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedFactor, setSelectedFactor] = useState<string | null>(null);

  // Mock credit score data - replace with real API
  const mockCreditData: CreditScoreData = {
    currentScore: 742,
    previousScore: 735,
    factors: {
      paymentHistory: 95,
      creditUtilization: 72,
      creditAge: 85,
      creditMix: 88,
      newCredit: 90
    },
    recommendations: [
      {
        title: "Reduce Credit Utilization",
        impact: 15,
        description: "Pay down your credit card balances to below 30% utilization",
        type: "positive"
      },
      {
        title: "Keep Old Accounts Open",
        impact: 8,
        description: "Maintain your oldest credit accounts to improve credit age",
        type: "neutral"
      },
      {
        title: "Avoid New Credit Applications",
        impact: -5,
        description: "Too many recent inquiries can temporarily lower your score",
        type: "warning"
      }
    ],
    achievements: [
      {
        title: "Payment Perfectionist",
        description: "Made 12 consecutive on-time payments",
        unlocked: true,
        icon: "🎯"
      },
      {
        title: "Credit Utilization Master",
        description: "Maintained under 30% utilization for 6 months",
        unlocked: false,
        icon: "⚡"
      },
      {
        title: "Credit Score Climber",
        description: "Increased score by 50+ points",
        unlocked: true,
        icon: "📈"
      },
      {
        title: "Financial Wellness Warrior",
        description: "Achieved 'Good' credit rating",
        unlocked: true,
        icon: "🛡️"
      }
    ]
  };

  const { data: creditData = mockCreditData } = useQuery<any>({
    queryKey: ["/api/credit-score"],
    enabled: !!user,
  });

  // Animate score counter
  useEffect(() => {
    const timer = setTimeout(() => {
      const increment = creditData.currentScore / 100;
      const counter = setInterval(() => {
        setAnimatedScore(prev => {
          const next = prev + increment;
          if (next >= creditData.currentScore) {
            clearInterval(counter);
            return creditData.currentScore;
          }
          return next;
        });
      }, 20);
      return () => clearInterval(counter);
    }, 500);
    
    return () => clearTimeout(timer);
  }, [creditData.currentScore]);

  const getScoreColor = (score: number) => {
    if (score >= 750) return "from-green-400 to-emerald-600";
    if (score >= 700) return "from-blue-400 to-blue-600";
    if (score >= 650) return "from-yellow-400 to-orange-500";
    return "from-red-400 to-red-600";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 750) return "Excellent";
    if (score >= 700) return "Good";
    if (score >= 650) return "Fair";
    return "Poor";
  };

  const getFactorColor = (value: number) => {
    if (value >= 90) return "text-green-600 bg-green-100";
    if (value >= 70) return "text-blue-600 bg-blue-100";
    if (value >= 50) return "text-yellow-600 bg-yellow-100";
    return "text-red-600 bg-red-100";
  };

  const factorDescriptions = {
    paymentHistory: "Your track record of making payments on time",
    creditUtilization: "How much of your available credit you're using",
    creditAge: "The average age of your credit accounts",
    creditMix: "The variety of credit types you have",
    newCredit: "Recent credit inquiries and new accounts"
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Credit Score</h1>
          <p className="text-gray-600">Real-time monitoring with actionable insights</p>
        </div>

        {/* Main Score Display */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <Card className="overflow-hidden">
              <CardContent className="p-8">
                <div className="text-center relative">
                  {/* Animated Score Circle */}
                  <div className="relative w-64 h-64 mx-auto mb-6">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
                      {/* Background circle */}
                      <circle
                        cx="100"
                        cy="100"
                        r="90"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="none"
                        className="text-gray-200"
                      />
                      {/* Animated progress circle */}
                      <motion.circle
                        cx="100"
                        cy="100"
                        r="90"
                        stroke="url(#gradient)"
                        strokeWidth="8"
                        fill="none"
                        strokeLinecap="round"
                        initial={{ strokeDasharray: "0 565.48" }}
                        animate={{ 
                          strokeDasharray: `${(animatedScore / 850) * 565.48} 565.48`
                        }}
                        transition={{ duration: 2, ease: "easeOut" }}
                      />
                      <defs>
                        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#10B981" />
                          <stop offset="100%" stopColor="#059669" />
                        </linearGradient>
                      </defs>
                    </svg>
                    
                    {/* Score Number */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <motion.div
                          className={`text-5xl font-bold bg-gradient-to-r ${getScoreColor(creditData.currentScore)} bg-clip-text text-transparent`}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
                        >
                          {Math.round(animatedScore)}
                        </motion.div>
                        <motion.p 
                          className="text-xl text-gray-600 font-medium"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 1 }}
                        >
                          {getScoreLabel(creditData.currentScore)}
                        </motion.p>
                      </div>
                    </div>
                    
                    {/* Floating particles */}
                    <AnimatePresence>
                      {[...Array(5)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="absolute w-2 h-2 bg-yellow-400 rounded-full"
                          initial={{ 
                            x: 100 + Math.cos(i * 72) * 80,
                            y: 100 + Math.sin(i * 72) * 80,
                            opacity: 0,
                            scale: 0
                          }}
                          animate={{ 
                            x: 100 + Math.cos(i * 72) * 120,
                            y: 100 + Math.sin(i * 72) * 120,
                            opacity: [0, 1, 0],
                            scale: [0, 1, 0]
                          }}
                          transition={{ 
                            delay: 2 + i * 0.1, 
                            duration: 2,
                            repeat: Infinity,
                            repeatDelay: 3
                          }}
                        />
                      ))}
                    </AnimatePresence>
                  </div>

                  {/* Score Change Indicator */}
                  <motion.div
                    className="flex items-center justify-center space-x-2"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.5 }}
                  >
                    {creditData.currentScore > creditData.previousScore ? (
                      <TrendingUp className="h-5 w-5 text-green-500" />
                    ) : (
                      <TrendingDown className="h-5 w-5 text-red-500" />
                    )}
                    <span className={`text-lg font-medium ${
                      creditData.currentScore > creditData.previousScore ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {creditData.currentScore > creditData.previousScore ? '+' : ''}
                      {creditData.currentScore - creditData.previousScore} this month
                    </span>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 2 }}
                  >
                    <Button
                      onClick={() => setShowDetails(!showDetails)}
                      className="mt-6"
                      variant="outline"
                    >
                      {showDetails ? 'Hide Details' : 'View Details'}
                    </Button>
                  </motion.div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Achievements Sidebar */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Award className="h-5 w-5 text-yellow-500" />
                  <span>Achievements</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {creditData.achievements.map((achievement: any, index: number) => (
                  <motion.div
                    key={index}
                    className={`p-3 rounded-lg border-2 transition-all duration-300 ${
                      achievement.unlocked 
                        ? 'border-yellow-200 bg-yellow-50' 
                        : 'border-gray-200 bg-gray-50'
                    }`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 2.5 + index * 0.1 }}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`text-2xl ${achievement.unlocked ? '' : 'grayscale opacity-50'}`}>
                        {achievement.icon}
                      </div>
                      <div>
                        <h4 className={`font-medium ${achievement.unlocked ? 'text-gray-900' : 'text-gray-500'}`}>
                          {achievement.title}
                        </h4>
                        <p className="text-sm text-gray-600">{achievement.description}</p>
                        {achievement.unlocked && (
                          <Badge className="mt-1 bg-green-100 text-green-800">
                            Unlocked
                          </Badge>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Detailed Analysis */}
        <AnimatePresence>
          {showDetails && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-8"
            >
              {/* Credit Factors */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="h-5 w-5" />
                    <span>Credit Score Factors</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    {Object.entries(creditData.factors).map(([factor, value], index) => (
                      <motion.div
                        key={factor}
                        className="text-center p-4 rounded-lg border-2 border-gray-200 hover:border-blue-300 transition-all cursor-pointer"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        onClick={() => setSelectedFactor(selectedFactor === factor ? null : factor)}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className={`text-2xl font-bold mb-2 ${getFactorColor(value as number).split(' ')[0]}`}>
                          {String(value)}%
                        </div>
                        <div className="text-sm font-medium text-gray-900 capitalize mb-2">
                          {factor.replace(/([A-Z])/g, ' $1').trim()}
                        </div>
                        <Progress value={value as number} className="h-2" />
                        
                        {selectedFactor === factor && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mt-3 text-xs text-gray-600 border-t pt-2"
                          >
                            {factorDescriptions[factor as keyof typeof factorDescriptions]}
                          </motion.div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Zap className="h-5 w-5 text-yellow-500" />
                    <span>Personalized Recommendations</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {creditData.recommendations.map((rec: any, index: number) => (
                    <motion.div
                      key={index}
                      className="flex items-start space-x-3 p-4 rounded-lg bg-gray-50"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      {rec.type === 'positive' && (
                        <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                      )}
                      {rec.type === 'warning' && (
                        <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5" />
                      )}
                      {rec.type === 'neutral' && (
                        <Star className="h-5 w-5 text-blue-500 mt-0.5" />
                      )}
                      
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-medium text-gray-900">{rec.title}</h4>
                          <Badge 
                            className={`${
                              rec.impact > 0 ? 'bg-green-100 text-green-800' : 
                              rec.impact < 0 ? 'bg-red-100 text-red-800' : 
                              'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {rec.impact > 0 ? '+' : ''}{rec.impact} pts
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">{rec.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>

              {/* Interactive Credit Score Range */}
              <Card>
                <CardHeader>
                  <CardTitle>Credit Score Ranges</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="relative">
                    <div className="flex justify-between mb-2 text-sm font-medium">
                      <span>Poor</span>
                      <span>Fair</span>
                      <span>Good</span>
                      <span>Very Good</span>
                      <span>Excellent</span>
                    </div>
                    <div className="relative h-8 bg-gradient-to-r from-red-500 via-yellow-500 via-blue-500 via-green-400 to-green-600 rounded-lg">
                      <motion.div
                        className="absolute top-0 w-2 h-8 bg-white border-2 border-gray-800 rounded"
                        initial={{ left: '0%' }}
                        animate={{ left: `${(creditData.currentScore - 300) / 5.5}%` }}
                        transition={{ delay: 2, duration: 1, ease: "easeOut" }}
                      >
                        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-2 py-1 rounded text-xs">
                          {creditData.currentScore}
                        </div>
                      </motion.div>
                    </div>
                    <div className="flex justify-between mt-2 text-xs text-gray-600">
                      <span>300</span>
                      <span>580</span>
                      <span>670</span>
                      <span>740</span>
                      <span>800</span>
                      <span>850</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      <MobileBottomNav />
    </div>
  );
}