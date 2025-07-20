import type { User, Account, Transaction, Loan, CreditCard, Investment } from '@shared/schema';

export interface FinancialMetrics {
  totalAssets: number;
  totalDebt: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  savingsRate: number;
  debtToIncomeRatio: number;
  creditUtilization: number;
  emergencyFundMonths: number;
}

export class FinancialHealthService {
  // Calculate overall financial health score (0-100)
  static calculateFinancialHealthScore(metrics: FinancialMetrics): {
    overallScore: number;
    savingsScore: number;
    spendingScore: number;
    investmentScore: number;
    debtScore: number;
    breakdown: {
      category: string;
      score: number;
      weight: number;
      impact: number;
    }[];
  } {
    // Individual scores (0-100)
    const savingsScore = this.calculateSavingsScore(metrics);
    const spendingScore = this.calculateSpendingScore(metrics);
    const investmentScore = this.calculateInvestmentScore(metrics);
    const debtScore = this.calculateDebtScore(metrics);

    // Weights for different categories
    const weights = {
      savings: 0.30,
      spending: 0.25,
      investment: 0.25,
      debt: 0.20
    };

    const breakdown = [
      { category: 'Savings', score: savingsScore, weight: weights.savings, impact: savingsScore * weights.savings },
      { category: 'Spending', score: spendingScore, weight: weights.spending, impact: spendingScore * weights.spending },
      { category: 'Investment', score: investmentScore, weight: weights.investment, impact: investmentScore * weights.investment },
      { category: 'Debt Management', score: debtScore, weight: weights.debt, impact: debtScore * weights.debt }
    ];

    const overallScore = Math.round(
      savingsScore * weights.savings +
      spendingScore * weights.spending +
      investmentScore * weights.investment +
      debtScore * weights.debt
    );

    return {
      overallScore,
      savingsScore,
      spendingScore,
      investmentScore,
      debtScore,
      breakdown
    };
  }

  private static calculateSavingsScore(metrics: FinancialMetrics): number {
    let score = 0;
    
    // Emergency fund (40 points max)
    if (metrics.emergencyFundMonths >= 6) score += 40;
    else if (metrics.emergencyFundMonths >= 3) score += 30;
    else if (metrics.emergencyFundMonths >= 1) score += 20;
    else score += 10;

    // Savings rate (60 points max)
    if (metrics.savingsRate >= 0.20) score += 60;
    else if (metrics.savingsRate >= 0.15) score += 50;
    else if (metrics.savingsRate >= 0.10) score += 40;
    else if (metrics.savingsRate >= 0.05) score += 20;
    else score += 0;

    return Math.min(score, 100);
  }

  private static calculateSpendingScore(metrics: FinancialMetrics): number {
    let score = 100;
    
    // Deduct points for high spending relative to income
    const spendingRatio = metrics.monthlyExpenses / metrics.monthlyIncome;
    
    if (spendingRatio > 0.90) score -= 40;
    else if (spendingRatio > 0.80) score -= 30;
    else if (spendingRatio > 0.70) score -= 20;
    else if (spendingRatio > 0.60) score -= 10;

    return Math.max(score, 0);
  }

  private static calculateInvestmentScore(metrics: FinancialMetrics): number {
    let score = 0;
    
    // Investment to total assets ratio
    const investmentRatio = metrics.totalAssets > 0 ? 
      (metrics.totalAssets - metrics.totalDebt) / metrics.totalAssets : 0;
    
    if (investmentRatio >= 0.30) score += 80;
    else if (investmentRatio >= 0.20) score += 60;
    else if (investmentRatio >= 0.10) score += 40;
    else if (investmentRatio >= 0.05) score += 20;

    // Diversification bonus (20 points max)
    score += 20; // This would be calculated based on actual portfolio diversity

    return Math.min(score, 100);
  }

  private static calculateDebtScore(metrics: FinancialMetrics): number {
    let score = 100;
    
    // Debt-to-income ratio
    if (metrics.debtToIncomeRatio > 0.40) score -= 50;
    else if (metrics.debtToIncomeRatio > 0.30) score -= 30;
    else if (metrics.debtToIncomeRatio > 0.20) score -= 20;
    else if (metrics.debtToIncomeRatio > 0.10) score -= 10;

    // Credit utilization
    if (metrics.creditUtilization > 0.80) score -= 30;
    else if (metrics.creditUtilization > 0.50) score -= 20;
    else if (metrics.creditUtilization > 0.30) score -= 10;

    return Math.max(score, 0);
  }

  // Generate personalized financial recommendations
  static generateRecommendations(metrics: FinancialMetrics, scores: any): string[] {
    const recommendations: string[] = [];

    if (scores.savingsScore < 70) {
      if (metrics.emergencyFundMonths < 3) {
        recommendations.push("Build an emergency fund covering 3-6 months of expenses");
      }
      if (metrics.savingsRate < 0.10) {
        recommendations.push("Increase your savings rate to at least 10% of income");
      }
    }

    if (scores.spendingScore < 70) {
      recommendations.push("Review and reduce monthly expenses to improve cash flow");
      recommendations.push("Create a detailed budget to track spending categories");
    }

    if (scores.debtScore < 70) {
      if (metrics.debtToIncomeRatio > 0.30) {
        recommendations.push("Focus on paying down high-interest debt");
      }
      if (metrics.creditUtilization > 0.30) {
        recommendations.push("Reduce credit card balances to improve credit utilization");
      }
    }

    if (scores.investmentScore < 50) {
      recommendations.push("Consider starting an investment portfolio for long-term growth");
      recommendations.push("Explore diversified investment options like index funds");
    }

    return recommendations;
  }

  // Generate achievement badges
  static generateAchievements(metrics: FinancialMetrics, scores: any): string[] {
    const achievements: string[] = [];

    if (scores.overallScore >= 90) achievements.push("Financial Expert");
    else if (scores.overallScore >= 80) achievements.push("Financial Pro");
    else if (scores.overallScore >= 70) achievements.push("Financial Enthusiast");

    if (metrics.emergencyFundMonths >= 6) achievements.push("Emergency Fund Master");
    if (metrics.savingsRate >= 0.20) achievements.push("Super Saver");
    if (metrics.debtToIncomeRatio <= 0.10) achievements.push("Debt-Free Champion");
    if (metrics.creditUtilization <= 0.10) achievements.push("Credit Optimizer");

    return achievements;
  }
}