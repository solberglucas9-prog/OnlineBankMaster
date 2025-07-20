import type { Transaction, SpendingInsight, AiRecommendation } from '@shared/schema';

export interface SpendingPattern {
  category: string;
  amount: number;
  frequency: number;
  trend: 'increasing' | 'decreasing' | 'stable';
  averageAmount: number;
  lastMonth: number;
  previousMonth: number;
}

export class AIInsightsService {
  // Analyze spending patterns and generate insights
  static analyzeSpendingPatterns(transactions: Transaction[]): SpendingPattern[] {
    const patterns = new Map<string, {
      amounts: number[];
      dates: Date[];
      total: number;
    }>();

    // Group transactions by category
    transactions.forEach(transaction => {
      const category = transaction.description?.toLowerCase().includes('grocery') ? 'Groceries' :
                      transaction.description?.toLowerCase().includes('gas') ? 'Transportation' :
                      transaction.description?.toLowerCase().includes('restaurant') ? 'Dining' :
                      transaction.description?.toLowerCase().includes('subscription') ? 'Subscriptions' :
                      'Other';

      if (!patterns.has(category)) {
        patterns.set(category, { amounts: [], dates: [], total: 0 });
      }

      const pattern = patterns.get(category)!;
      pattern.amounts.push(Math.abs(parseFloat(transaction.amount)));
      pattern.dates.push(new Date(transaction.createdAt!));
      pattern.total += Math.abs(parseFloat(transaction.amount));
    });

    // Calculate trends and insights
    return Array.from(patterns.entries()).map(([category, data]) => {
      const sortedDates = data.dates.sort((a, b) => a.getTime() - b.getTime());
      const recentData = data.amounts.slice(-10); // Last 10 transactions
      const olderData = data.amounts.slice(-20, -10); // Previous 10 transactions

      const recentAvg = recentData.reduce((a, b) => a + b, 0) / recentData.length || 0;
      const olderAvg = olderData.reduce((a, b) => a + b, 0) / olderData.length || 0;

      let trend: 'increasing' | 'decreasing' | 'stable' = 'stable';
      if (recentAvg > olderAvg * 1.1) trend = 'increasing';
      else if (recentAvg < olderAvg * 0.9) trend = 'decreasing';

      return {
        category,
        amount: data.total,
        frequency: data.amounts.length,
        trend,
        averageAmount: data.total / data.amounts.length,
        lastMonth: recentAvg,
        previousMonth: olderAvg
      };
    }).sort((a, b) => b.amount - a.amount);
  }

  // Generate AI-powered recommendations
  static generateAIRecommendations(
    patterns: SpendingPattern[],
    totalIncome: number,
    totalExpenses: number
  ): AiRecommendation[] {
    const recommendations: Partial<AiRecommendation>[] = [];

    // Savings recommendations
    const savingsRate = (totalIncome - totalExpenses) / totalIncome;
    if (savingsRate < 0.10) {
      recommendations.push({
        type: 'saving',
        title: 'Boost Your Savings Rate',
        description: `You're currently saving ${(savingsRate * 100).toFixed(1)}% of your income. Financial experts recommend saving at least 10%. Consider reducing discretionary spending or finding additional income sources.`,
        potentialSavings: totalIncome * 0.10 - (totalIncome - totalExpenses),
        confidence: 0.85,
        priority: 'high'
      });
    }

    // High spending category recommendations
    const topCategory = patterns[0];
    if (topCategory && topCategory.trend === 'increasing') {
      recommendations.push({
        type: 'spending',
        title: `Monitor ${topCategory.category} Spending`,
        description: `Your ${topCategory.category.toLowerCase()} spending has increased by ${((topCategory.lastMonth - topCategory.previousMonth) / topCategory.previousMonth * 100).toFixed(1)}% recently. Consider setting a monthly budget for this category.`,
        potentialSavings: topCategory.lastMonth - topCategory.previousMonth,
        confidence: 0.75,
        priority: 'medium'
      });
    }

    // Subscription optimization
    const subscriptionPattern = patterns.find(p => p.category === 'Subscriptions');
    if (subscriptionPattern && subscriptionPattern.frequency > 5) {
      recommendations.push({
        type: 'spending',
        title: 'Review Subscription Services',
        description: `You have multiple subscription services totaling $${subscriptionPattern.amount.toFixed(2)} this period. Review and cancel unused subscriptions to save money.`,
        potentialSavings: subscriptionPattern.amount * 0.3, // Assume 30% could be saved
        confidence: 0.70,
        priority: 'medium'
      });
    }

    // Investment recommendations
    if (savingsRate > 0.15) {
      recommendations.push({
        type: 'investment',
        title: 'Consider Investment Opportunities',
        description: `You have a healthy savings rate of ${(savingsRate * 100).toFixed(1)}%. Consider investing excess savings in diversified portfolios for long-term growth.`,
        confidence: 0.80,
        priority: 'medium'
      });
    }

    // Credit optimization
    recommendations.push({
      type: 'credit',
      title: 'Optimize Payment Timing',
      description: 'Pay credit card balances before statement dates to improve credit utilization ratios and boost your credit score.',
      confidence: 0.90,
      priority: 'low'
    });

    return recommendations.map((rec, index) => ({
      id: index + 1,
      userId: 0, // Will be set by caller
      type: rec.type!,
      title: rec.title!,
      description: rec.description!,
      potentialSavings: rec.potentialSavings,
      confidence: rec.confidence!,
      priority: rec.priority!,
      status: 'active',
      isActioned: false,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    })) as AiRecommendation[];
  }

  // Generate spending insights
  static generateSpendingInsights(patterns: SpendingPattern[]): Partial<SpendingInsight>[] {
    return patterns.map(pattern => ({
      category: pattern.category,
      amount: pattern.amount,
      period: 'monthly',
      trend: pattern.trend,
      recommendation: this.getSpendingRecommendation(pattern),
      priority: pattern.trend === 'increasing' ? 'high' : 'medium',
      isViewed: false,
      createdAt: new Date()
    }));
  }

  private static getSpendingRecommendation(pattern: SpendingPattern): string {
    switch (pattern.trend) {
      case 'increasing':
        return `Your ${pattern.category.toLowerCase()} spending has increased. Consider setting a monthly budget limit.`;
      case 'decreasing':
        return `Great job reducing your ${pattern.category.toLowerCase()} spending! Keep up the good work.`;
      default:
        return `Your ${pattern.category.toLowerCase()} spending is stable. Monitor for any unexpected changes.`;
    }
  }
}