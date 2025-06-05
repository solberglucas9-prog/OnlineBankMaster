interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface FinancialContext {
  topic: string;
  keywords: string[];
  response: string;
  followUp?: string[];
}

export class AIFinancialAssistant {
  private financialKnowledge: FinancialContext[] = [
    {
      topic: 'account_opening',
      keywords: ['open account', 'new account', 'create account', 'sign up', 'register'],
      response: 'Opening an account with Capital Bankers is simple! You can start online in just a few minutes. We offer checking accounts with no monthly fees, savings accounts with competitive rates, and business accounts. Would you like me to guide you through the process or explain our account types?',
      followUp: ['Tell me about account types', 'What documents do I need?', 'How long does approval take?']
    },
    {
      topic: 'wire_transfers',
      keywords: ['wire transfer', 'international transfer', 'send money abroad', 'wire fee'],
      response: 'Our wire transfer service allows you to send money domestically and internationally. Domestic wires are processed same-day for $25, while international wires take 1-3 business days with fees starting at $45. All transfers require admin approval for security.',
      followUp: ['What information do I need?', 'How long does it take?', 'Are there daily limits?']
    },
    {
      topic: 'cryptocurrency',
      keywords: ['crypto', 'bitcoin', 'ethereum', 'digital currency', 'cryptocurrency wallet'],
      response: 'Capital Bankers offers integrated cryptocurrency services! You can buy, sell, and store Bitcoin, Ethereum, and other major cryptocurrencies directly through your account. We provide secure wallets with institutional-grade security and real-time market data.',
      followUp: ['What cryptocurrencies are supported?', 'What are the fees?', 'Is it secure?']
    },
    {
      topic: 'mobile_banking',
      keywords: ['mobile app', 'phone banking', 'mobile deposit', 'app features'],
      response: 'Our mobile app provides full banking functionality including account management, mobile check deposit, bill pay, transfers, and cryptocurrency trading. The app features biometric authentication and real-time notifications for enhanced security.',
      followUp: ['How do I download the app?', 'Is mobile deposit available?', 'What security features are included?']
    },
    {
      topic: 'investment_advice',
      keywords: ['invest', 'portfolio', 'stocks', 'bonds', 'retirement', 'savings strategy'],
      response: 'Our investment platform offers portfolio management tools, market insights, and educational resources. We provide access to stocks, bonds, ETFs, and mutual funds with competitive rates. For personalized advice, consider speaking with one of our certified financial advisors.',
      followUp: ['What investment options are available?', 'How do I start investing?', 'What are the fees?']
    },
    {
      topic: 'security',
      keywords: ['security', 'fraud', 'protect account', 'suspicious activity', 'safe banking'],
      response: 'Capital Bankers uses bank-level encryption, multi-factor authentication, and 24/7 fraud monitoring. We never ask for sensitive information via email or phone. If you notice suspicious activity, contact us immediately at 1-800-SECURE-1.',
      followUp: ['How do I report fraud?', 'What security features do you offer?', 'How do I enable 2FA?']
    },
    {
      topic: 'fees_rates',
      keywords: ['fees', 'rates', 'interest rate', 'charges', 'cost', 'pricing'],
      response: 'We offer transparent pricing with no hidden fees. Checking accounts have no monthly maintenance fees, savings accounts earn competitive interest rates, and we provide detailed fee schedules for all services. Many services like online transfers are completely free.',
      followUp: ['What are your current rates?', 'Are there any hidden fees?', 'How can I avoid fees?']
    },
    {
      topic: 'bill_payment',
      keywords: ['pay bills', 'bill pay', 'automatic payments', 'recurring payments'],
      response: 'Our bill pay service lets you pay any bill online or through our mobile app. You can set up one-time or recurring payments, schedule future payments, and receive payment confirmations. Most payments are processed within 1-2 business days at no charge.',
      followUp: ['How do I set up bill pay?', 'Can I schedule recurring payments?', 'What if a payment fails?']
    },
    {
      topic: 'customer_support',
      keywords: ['help', 'support', 'contact', 'phone number', 'customer service'],
      response: 'Our customer support team is available 24/7 to assist you. You can reach us by phone at 1-800-CAPITAL, through this live chat, or by visiting any of our branch locations. We also offer comprehensive online help resources and FAQs.',
      followUp: ['What are your hours?', 'Do you have physical branches?', 'How can I schedule an appointment?']
    },
    {
      topic: 'loans_credit',
      keywords: ['loan', 'credit', 'mortgage', 'personal loan', 'business loan', 'line of credit'],
      response: 'We offer various lending solutions including personal loans, business loans, mortgages, and lines of credit. Our competitive rates and flexible terms are designed to meet your financial needs. Pre-qualification is available online with no impact to your credit score.',
      followUp: ['What loan types do you offer?', 'How do I apply for a loan?', 'What are current rates?']
    }
  ];

  private conversationContext: ChatMessage[] = [];

  public async processMessage(userMessage: string, conversationHistory: ChatMessage[] = []): Promise<string> {
    this.conversationContext = conversationHistory;
    
    const normalizedMessage = userMessage.toLowerCase().trim();
    
    // Check for greeting
    if (this.isGreeting(normalizedMessage)) {
      return this.generateGreeting();
    }
    
    // Check for gratitude/closing
    if (this.isGratitude(normalizedMessage)) {
      return this.generateGratitudeResponse();
    }
    
    // Find relevant financial context
    const relevantContext = this.findRelevantContext(normalizedMessage);
    
    if (relevantContext) {
      return this.generateContextualResponse(relevantContext, userMessage);
    }
    
    // Default response for unmatched queries
    return this.generateDefaultResponse(userMessage);
  }

  private isGreeting(message: string): boolean {
    const greetings = ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'help'];
    return greetings.some(greeting => message.includes(greeting));
  }

  private isGratitude(message: string): boolean {
    const gratitudeWords = ['thank', 'thanks', 'appreciate', 'helpful', 'great', 'perfect', 'bye', 'goodbye'];
    return gratitudeWords.some(word => message.includes(word));
  }

  private findRelevantContext(message: string): FinancialContext | null {
    for (const context of this.financialKnowledge) {
      if (context.keywords.some(keyword => message.includes(keyword))) {
        return context;
      }
    }
    return null;
  }

  private generateGreeting(): string {
    const greetings = [
      "Hello! I'm your AI financial assistant at Capital Bankers. How can I help you with your banking needs today?",
      "Hi there! Welcome to Capital Bankers. I'm here to assist you with any questions about our banking services, investments, or account management.",
      "Good day! I'm your personal banking assistant. Whether you need help with transfers, investments, or account questions, I'm here to help!"
    ];
    return greetings[Math.floor(Math.random() * greetings.length)];
  }

  private generateGratitudeResponse(): string {
    const responses = [
      "You're very welcome! If you have any other banking questions, feel free to ask. Have a great day!",
      "Happy to help! Don't hesitate to reach out if you need any assistance with your Capital Bankers account.",
      "Glad I could assist you today! Remember, I'm available 24/7 for any banking questions you might have."
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  private generateContextualResponse(context: FinancialContext, originalMessage: string): string {
    let response = context.response;
    
    // Add personalization based on message context
    if (originalMessage.toLowerCase().includes('urgent') || originalMessage.toLowerCase().includes('asap')) {
      response += " This seems urgent - I'll make sure to prioritize your request.";
    }
    
    if (originalMessage.toLowerCase().includes('new customer') || originalMessage.toLowerCase().includes('first time')) {
      response += " Since you're new to Capital Bankers, I'd be happy to give you a complete overview of our services.";
    }
    
    return response;
  }

  private generateDefaultResponse(message: string): string {
    const defaultResponses = [
      "That's a great question! While I don't have specific information about that topic, I can connect you with one of our specialist team members who can provide detailed assistance. Would you like me to arrange that?",
      "I want to make sure I give you accurate information about that. Let me connect you with our customer service team who can provide specialized help with your specific needs.",
      "For detailed information about that topic, I'd recommend speaking with one of our banking specialists. They can provide personalized guidance based on your specific situation. Shall I arrange a callback?"
    ];
    
    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
  }

  public generateQuickResponses(lastMessage: string): string[] {
    const normalizedMessage = lastMessage.toLowerCase();
    
    if (this.isGreeting(normalizedMessage)) {
      return [
        "Tell me about your services",
        "I want to open an account",
        "Help with transfers"
      ];
    }
    
    const context = this.findRelevantContext(normalizedMessage);
    if (context && context.followUp) {
      return context.followUp;
    }
    
    return [
      "Tell me more",
      "What are the fees?",
      "How do I get started?"
    ];
  }

  public async analyzeCustomerSentiment(message: string): Promise<'positive' | 'neutral' | 'negative'> {
    const positiveWords = ['great', 'excellent', 'good', 'helpful', 'thank', 'perfect', 'amazing'];
    const negativeWords = ['terrible', 'awful', 'bad', 'horrible', 'frustrated', 'angry', 'upset', 'problem'];
    
    const normalizedMessage = message.toLowerCase();
    
    const positiveCount = positiveWords.filter(word => normalizedMessage.includes(word)).length;
    const negativeCount = negativeWords.filter(word => normalizedMessage.includes(word)).length;
    
    if (negativeCount > positiveCount) return 'negative';
    if (positiveCount > negativeCount) return 'positive';
    return 'neutral';
  }
}

export const aiAssistant = new AIFinancialAssistant();