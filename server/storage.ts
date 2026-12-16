import {
  users,
  accounts,
  transactions,
  payees,
  billPayments,
  wireTransfers,
  cryptoWallets,
  cryptoTransactions,
  adminLogs,
  thirdPartyPaymentNotices,
  systemSettings,
  paymentProviders,
  paymentTransactions,
  adminApprovals,
  depositWithdrawalLogs,
  twoFactorAuth,
  smsVerifications,
  securityLogs,
  passkeys,
  loans,
  loanPayments,
  creditCards,
  creditCardTransactions,
  investments,
  portfolioHistory,
  financialHealthScore,
  financialGoals,
  goalContributions,
  userProgress,
  tutorials,
  spendingInsights,
  aiRecommendations,
  type User,
  type InsertUser,
  type Account,
  type InsertAccount,
  type Transaction,
  type InsertTransaction,
  type Payee,
  type InsertPayee,
  type BillPayment,
  type InsertBillPayment,
  type WireTransfer,
  type InsertWireTransfer,
  type CryptoWallet,
  type InsertCryptoWallet,
  type CryptoTransaction,
  type InsertCryptoTransaction,
  type AdminLog,
  type InsertAdminLog,
  type ThirdPartyPaymentNotice,
  type InsertThirdPartyPaymentNotice,
  type SystemSetting,
  type InsertSystemSetting,
  type PaymentProvider,
  type InsertPaymentProvider,
  type PaymentTransaction,
  type InsertPaymentTransaction,
  type TwoFactorAuth,
  type InsertTwoFactorAuth,
  type SmsVerification,
  type InsertSmsVerification,
  type SecurityLog,
  type InsertSecurityLog,
  type Passkey,
  type InsertPasskey,
  type Loan,
  type InsertLoan,
  type LoanPayment,
  type InsertLoanPayment,
  type CreditCard,
  type InsertCreditCard,
  type CreditCardTransaction,
  type InsertCreditCardTransaction,
  type Investment,
  type InsertInvestment,
  type PortfolioHistory,
  type InsertPortfolioHistory,
  type FinancialHealthScore,
  type InsertFinancialHealthScore,
  type FinancialGoal,
  type InsertFinancialGoal,
  type GoalContribution,
  type InsertGoalContribution,
  type UserProgress,
  type InsertUserProgress,
  type Tutorial,
  type InsertTutorial,
  type SpendingInsight,
  type InsertSpendingInsight,
  type AiRecommendation,
  type InsertAiRecommendation,
  type AdminApproval,
  type InsertAdminApproval,
  type DepositWithdrawalLog,
  type InsertDepositWithdrawalLog,
  type ProfileUpdateData,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, gte, lte, and, inArray } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(insertUser: InsertUser): Promise<User>;
  updateUserLastLogin(id: number): Promise<void>;
  updateUserProfile(id: number, profileData: ProfileUpdateData): Promise<User>;
  updateUserPassword(id: number, hashedPassword: string): Promise<void>;
  updateUserKYC(id: number, kycData: Partial<User>): Promise<User>;

  // Account methods
  getUserAccounts(userId: number): Promise<Account[]>;
  getAccount(id: number): Promise<Account | undefined>;
  createAccount(insertAccount: InsertAccount): Promise<Account>;
  updateAccountBalance(id: number, newBalance: string): Promise<void>;
  updateAccountSettings(id: number, data: { accountName?: string; isActive?: boolean }): Promise<Account>;

  // Transaction methods
  getUserTransactions(userId: number, accountId?: number, limit?: number, offset?: number): Promise<Transaction[]>;
  getAccountTransactions(accountId: number, startDate?: string, endDate?: string): Promise<Transaction[]>;
  createTransaction(insertTransaction: InsertTransaction): Promise<Transaction>;
  processTransfer(transferData: InsertTransaction): Promise<Transaction>;

  // Payee methods
  getUserPayees(userId: number): Promise<Payee[]>;
  getPayee(id: number): Promise<Payee | undefined>;
  createPayee(insertPayee: InsertPayee): Promise<Payee>;

  // Bill payment methods
  getUserBillPayments(userId: number): Promise<Array<BillPayment & { payee: { id: number; name: string } | null }>>;
  createBillPayment(insertBillPayment: InsertBillPayment): Promise<BillPayment>;
  updateBillPaymentStatus(id: number, status: string): Promise<BillPayment>;
  updateTransactionStatus(id: number, status: string): Promise<Transaction>;

  // Wire transfer methods
  getUserWireTransfers(userId: number): Promise<WireTransfer[]>;
  getWireTransfer(id: number): Promise<WireTransfer | undefined>;
  createWireTransfer(insertWireTransfer: InsertWireTransfer): Promise<WireTransfer>;
  updateWireTransferStatus(id: number, status: string, confirmationNumber?: string): Promise<WireTransfer>;
  confirmWireTransferFeePayment(id: number, adminUserId: number, feeTransactionId?: string): Promise<WireTransfer>;
  processWireTransfer(id: number): Promise<WireTransfer>;

  // Crypto wallet methods
  getUserCryptoWallets(userId: number): Promise<CryptoWallet[]>;
  getCryptoWallet(id: number): Promise<CryptoWallet | undefined>;
  getCryptoWalletByAddress(address: string): Promise<CryptoWallet | undefined>;
  createCryptoWallet(insertWallet: InsertCryptoWallet): Promise<CryptoWallet>;
  updateCryptoWalletBalance(id: number, newBalance: string): Promise<void>;

  // Crypto transaction methods
  getUserCryptoTransactions(userId: number, limit?: number, offset?: number): Promise<CryptoTransaction[]>;
  getCryptoTransaction(id: number): Promise<CryptoTransaction | undefined>;
  createCryptoTransaction(insertTransaction: InsertCryptoTransaction): Promise<CryptoTransaction>;
  updateCryptoTransactionStatus(id: number, status: string, transactionHash?: string, confirmations?: number): Promise<CryptoTransaction>;

  // Admin methods
  getAllUsers(limit?: number, offset?: number): Promise<User[]>;
  updateUserRole(userId: number, role: string): Promise<User>;
  updateUserStatus(userId: number, status: string): Promise<User>;
  updateUserCardPermissions(userId: number, permissions: {
    cardOrderingEnabled?: boolean;
    cardManagementEnabled?: boolean;
    cardLockUnlockEnabled?: boolean;
    cardLimitsEnabled?: boolean;
  }): Promise<User>;
  getAllTransactions(limit?: number, offset?: number): Promise<Transaction[]>;
  getAllWireTransfers(limit?: number, offset?: number): Promise<WireTransfer[]>;
  getAllCryptoTransactions(limit?: number, offset?: number): Promise<CryptoTransaction[]>;
  createAdminLog(insertLog: InsertAdminLog): Promise<AdminLog>;
  getAdminLogs(limit?: number, offset?: number): Promise<AdminLog[]>;

  // Third-party payment notice methods
  getWireTransferNotices(wireTransferId: number): Promise<ThirdPartyPaymentNotice[]>;
  getAllPaymentNotices(limit?: number, offset?: number): Promise<ThirdPartyPaymentNotice[]>;
  getPaymentNotice(id: number): Promise<ThirdPartyPaymentNotice | undefined>;
  createPaymentNotice(insertNotice: InsertThirdPartyPaymentNotice): Promise<ThirdPartyPaymentNotice>;
  updatePaymentNoticeStatus(id: number, status: string, adminNotes?: string, approvedBy?: number): Promise<ThirdPartyPaymentNotice>;
  getNoticeTemplates(): Promise<ThirdPartyPaymentNotice[]>;
  createNoticeTemplate(insertTemplate: InsertThirdPartyPaymentNotice): Promise<ThirdPartyPaymentNotice>;

  // System settings methods
  getSystemSettings(category?: string): Promise<SystemSetting[]>;
  getSystemSetting(key: string): Promise<SystemSetting | undefined>;
  updateSystemSetting(key: string, value: string, updatedBy: number): Promise<SystemSetting>;
  createSystemSetting(insertSetting: InsertSystemSetting): Promise<SystemSetting>;

  // Payment provider methods
  getPaymentProviders(isActive?: boolean): Promise<PaymentProvider[]>;
  getPaymentProvider(id: number): Promise<PaymentProvider | undefined>;
  getPaymentProviderByType(providerType: string): Promise<PaymentProvider | undefined>;
  createPaymentProvider(insertProvider: InsertPaymentProvider): Promise<PaymentProvider>;
  updatePaymentProvider(id: number, updateData: Partial<InsertPaymentProvider>): Promise<PaymentProvider>;
  
  // Payment transaction methods
  getUserPaymentTransactions(userId: number, limit?: number, offset?: number): Promise<PaymentTransaction[]>;
  getPaymentTransaction(id: number): Promise<PaymentTransaction | undefined>;
  createPaymentTransaction(insertTransaction: InsertPaymentTransaction): Promise<PaymentTransaction>;
  updatePaymentTransactionStatus(id: number, status: string, providerTransactionId?: string, adminNotes?: string): Promise<PaymentTransaction>;
  getAllPaymentTransactions(limit?: number, offset?: number): Promise<PaymentTransaction[]>;

  // Advanced Security Methods
  getTwoFactorAuth(userId: number): Promise<TwoFactorAuth | undefined>;
  createTwoFactorAuth(data: InsertTwoFactorAuth): Promise<TwoFactorAuth>;
  updateTwoFactorAuth(userId: number, data: Partial<InsertTwoFactorAuth>): Promise<TwoFactorAuth>;
  createSmsVerification(data: InsertSmsVerification): Promise<SmsVerification>;
  verifySmsCode(userId: number, code: string, purpose: string): Promise<boolean>;
  createSecurityLog(data: InsertSecurityLog): Promise<SecurityLog>;
  getUserSecurityLogs(userId: number, limit?: number): Promise<SecurityLog[]>;
  getUserPasskeys(userId: number): Promise<Passkey[]>;
  getPasskeyByCredentialId(credentialId: string): Promise<Passkey | undefined>;
  createPasskey(data: InsertPasskey): Promise<Passkey>;
  updatePasskeyCounter(id: number, counter: number): Promise<void>;
  deleteUserPasskeys(userId: number): Promise<void>;

  // Loan Management Methods
  getUserLoans(userId: number): Promise<Loan[]>;
  getLoan(id: number): Promise<Loan | undefined>;
  createLoan(data: InsertLoan): Promise<Loan>;
  updateLoan(id: number, data: Partial<InsertLoan>): Promise<Loan>;
  getLoanPayments(loanId: number): Promise<LoanPayment[]>;
  createLoanPayment(data: InsertLoanPayment): Promise<LoanPayment>;

  // Credit Card Management Methods
  getUserCreditCards(userId: number): Promise<CreditCard[]>;
  getCreditCard(id: number): Promise<CreditCard | undefined>;
  createCreditCard(data: InsertCreditCard): Promise<CreditCard>;
  updateCreditCard(id: number, data: Partial<InsertCreditCard>): Promise<CreditCard>;
  getCreditCardTransactions(cardId: number, limit?: number): Promise<CreditCardTransaction[]>;
  createCreditCardTransaction(data: InsertCreditCardTransaction): Promise<CreditCardTransaction>;

  // Investment Portfolio Methods
  getUserInvestments(userId: number): Promise<Investment[]>;
  getInvestment(id: number): Promise<Investment | undefined>;
  createInvestment(data: InsertInvestment): Promise<Investment>;
  updateInvestment(id: number, data: Partial<InsertInvestment>): Promise<Investment>;
  getUserPortfolioHistory(userId: number, limit?: number): Promise<PortfolioHistory[]>;
  createPortfolioHistory(data: InsertPortfolioHistory): Promise<PortfolioHistory>;

  // Financial Health & Goals Methods
  getFinancialHealthScore(userId: number): Promise<FinancialHealthScore | undefined>;
  createFinancialHealthScore(data: InsertFinancialHealthScore): Promise<FinancialHealthScore>;
  updateFinancialHealthScore(userId: number, data: Partial<InsertFinancialHealthScore>): Promise<FinancialHealthScore>;
  getUserFinancialGoals(userId: number): Promise<FinancialGoal[]>;
  getFinancialGoal(id: number): Promise<FinancialGoal | undefined>;
  createFinancialGoal(data: InsertFinancialGoal): Promise<FinancialGoal>;
  updateFinancialGoal(id: number, data: Partial<InsertFinancialGoal>): Promise<FinancialGoal>;
  getGoalContributions(goalId: number): Promise<GoalContribution[]>;
  createGoalContribution(data: InsertGoalContribution): Promise<GoalContribution>;

  // Gamified Learning Methods
  getUserProgress(userId: number): Promise<UserProgress | undefined>;
  createUserProgress(data: InsertUserProgress): Promise<UserProgress>;
  updateUserProgress(userId: number, data: Partial<InsertUserProgress>): Promise<UserProgress>;
  getTutorials(category?: string): Promise<Tutorial[]>;
  getTutorial(id: number): Promise<Tutorial | undefined>;
  createTutorial(data: InsertTutorial): Promise<Tutorial>;

  // AI-Powered Insights Methods
  getUserSpendingInsights(userId: number, limit?: number): Promise<SpendingInsight[]>;
  createSpendingInsight(data: InsertSpendingInsight): Promise<SpendingInsight>;
  getUserAiRecommendations(userId: number, limit?: number): Promise<AiRecommendation[]>;
  createAiRecommendation(data: InsertAiRecommendation): Promise<AiRecommendation>;
  updateAiRecommendation(id: number, data: Partial<InsertAiRecommendation>): Promise<AiRecommendation>;

  // Admin approval methods
  createAdminApproval(approval: InsertAdminApproval): Promise<AdminApproval>;
  getAdminApproval(id: number): Promise<AdminApproval | undefined>;
  getPendingApprovals(): Promise<AdminApproval[]>;
  getUserPendingApprovals(userId: number): Promise<AdminApproval[]>;
  updateApprovalStatus(id: number, status: string, adminUserId: number, adminNotes?: string, rejectionReason?: string): Promise<AdminApproval>;
  createDepositWithdrawalLog(log: InsertDepositWithdrawalLog): Promise<DepositWithdrawalLog>;
  getDepositWithdrawalLogs(userId?: number, limit?: number): Promise<DepositWithdrawalLog[]>;
  updateAdminApproval(id: number, updateData: Partial<AdminApproval>): Promise<AdminApproval>;

  // Aliases used by some routes
  getPortfolioHistory(userId: number, limit?: number): Promise<PortfolioHistory[]>;
  getAllTutorials(category?: string): Promise<Tutorial[]>;
  getLeaderboard(limit?: number): Promise<any[]>;
  getSpendingInsights(userId: number, limit?: number): Promise<SpendingInsight[]>;
  getAiRecommendations(userId: number, limit?: number): Promise<AiRecommendation[]>;
}

// Coerce ISO-string date fields (from JSON request bodies) to Date for drizzle inserts.
function coerceDates<T extends Record<string, any>>(obj: T, keys: string[]): T {
  const out: Record<string, any> = { ...(obj as Record<string, any>) };
  for (const k of keys) {
    const v = out[k];
    if (typeof v === "string" && v.length > 0) out[k] = new Date(v);
  }
  return out as T;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUserLastLogin(id: number): Promise<void> {
    await db
      .update(users)
      .set({ lastLogin: new Date() })
      .where(eq(users.id, id));
  }

  async updateUserProfile(id: number, profileData: ProfileUpdateData): Promise<User> {
    await db
      .update(users)
      .set({
        ...profileData,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id));
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async updateUserPassword(id: number, hashedPassword: string): Promise<void> {
    await db
      .update(users)
      .set({
        password: hashedPassword,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id));
  }

  async updateUserKYC(id: number, kycData: Partial<User>): Promise<User> {
    await db
      .update(users)
      .set({
        ...kycData,
        updatedAt: new Date(),
      })
      .where(eq(users.id, id));
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  // Account methods
  async getUserAccounts(userId: number): Promise<Account[]> {
    return await db.select().from(accounts).where(eq(accounts.userId, userId));
  }

  async getAccount(id: number): Promise<Account | undefined> {
    const [account] = await db.select().from(accounts).where(eq(accounts.id, id));
    return account || undefined;
  }

  async createAccount(insertAccount: InsertAccount): Promise<Account> {
    const [account] = await db.insert(accounts).values(insertAccount).returning();
    return account;
  }

  async updateAccountBalance(id: number, newBalance: string): Promise<void> {
    await db
      .update(accounts)
      .set({ balance: newBalance })
      .where(eq(accounts.id, id));
  }

  async updateAccountSettings(id: number, data: { accountName?: string; isActive?: boolean }): Promise<Account> {
    await db.update(accounts).set(data).where(eq(accounts.id, id));
    const [account] = await db.select().from(accounts).where(eq(accounts.id, id));
    return account;
  }

  // Transaction methods
  async getUserTransactions(userId: number, accountId?: number, limit = 50, offset = 0): Promise<Transaction[]> {
    if (accountId) {
      return await db
        .select()
        .from(transactions)
        .where(eq(transactions.fromAccountId, accountId))
        .orderBy(desc(transactions.createdAt))
        .limit(limit)
        .offset(offset);
    } else {
      // Get all user accounts first, then get transactions for those accounts
      const userAccounts = await db.select().from(accounts).where(eq(accounts.userId, userId));
      const accountIds = userAccounts.map((acc: any) => acc.id);
      
      if (accountIds.length === 0) {
        return [];
      }
      
      return await db
        .select()
        .from(transactions)
        .where(inArray(transactions.fromAccountId, accountIds))
        .orderBy(desc(transactions.createdAt))
        .limit(limit)
        .offset(offset);
    }
  }

  async getAccountTransactions(accountId: number, startDate?: string, endDate?: string): Promise<Transaction[]> {
    if (startDate && endDate) {
      return await db
        .select()
        .from(transactions)
        .where(
          and(
            eq(transactions.fromAccountId, accountId),
            gte(transactions.createdAt, new Date(startDate)),
            lte(transactions.createdAt, new Date(endDate))
          )
        )
        .orderBy(desc(transactions.createdAt));
    }
    
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.fromAccountId, accountId))
      .orderBy(desc(transactions.createdAt));
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const [transaction] = await db.insert(transactions).values(insertTransaction).returning();
    return transaction;
  }

  async processTransfer(transferData: InsertTransaction): Promise<Transaction> {
    const [transaction] = await db.insert(transactions).values(transferData).returning();
    return transaction;
  }

  // Payee methods
  async getUserPayees(userId: number): Promise<Payee[]> {
    return await db.select().from(payees).where(eq(payees.userId, userId));
  }

  async getPayee(id: number): Promise<Payee | undefined> {
    const [payee] = await db.select().from(payees).where(eq(payees.id, id));
    return payee || undefined;
  }

  async createPayee(insertPayee: InsertPayee): Promise<Payee> {
    const [payee] = await db.insert(payees).values(insertPayee).returning();
    return payee;
  }

  // Bill payment methods
  async getUserBillPayments(userId: number): Promise<Array<BillPayment & { payee: { id: number; name: string } | null }>> {
    return await db
      .select({
        id: billPayments.id,
        userId: billPayments.userId,
        payeeId: billPayments.payeeId,
        fromAccountId: billPayments.fromAccountId,
        amount: billPayments.amount,
        dueDate: billPayments.dueDate,
        description: billPayments.description,
        status: billPayments.status,
        processedAt: billPayments.processedAt,
        createdAt: billPayments.createdAt,
        payee: {
          id: payees.id,
          name: payees.name,
        },
      })
      .from(billPayments)
      .leftJoin(payees, eq(billPayments.payeeId, payees.id))
      .where(eq(billPayments.userId, userId))
      .orderBy(desc(billPayments.createdAt));
  }

  async createBillPayment(insertBillPayment: InsertBillPayment): Promise<BillPayment> {
    const [billPayment] = await db.insert(billPayments).values(insertBillPayment).returning();
    return billPayment;
  }

  async updateBillPaymentStatus(id: number, status: string): Promise<BillPayment> {
    await db
      .update(billPayments)
      .set({ status, processedAt: status === "completed" ? new Date() : undefined })
      .where(eq(billPayments.id, id));
    const [billPayment] = await db.select().from(billPayments).where(eq(billPayments.id, id));
    return billPayment;
  }

  async updateTransactionStatus(id: number, status: string): Promise<Transaction> {
    await db.update(transactions).set({ status }).where(eq(transactions.id, id));
    const [transaction] = await db.select().from(transactions).where(eq(transactions.id, id));
    return transaction;
  }

  // Wire transfer methods
  async getUserWireTransfers(userId: number): Promise<WireTransfer[]> {
    return await db.select().from(wireTransfers).where(eq(wireTransfers.userId, userId));
  }

  async getWireTransfer(id: number): Promise<WireTransfer | undefined> {
    const [wireTransfer] = await db.select().from(wireTransfers).where(eq(wireTransfers.id, id));
    return wireTransfer || undefined;
  }

  async createWireTransfer(insertWireTransfer: InsertWireTransfer): Promise<WireTransfer> {
    const [wireTransfer] = await db.insert(wireTransfers).values(insertWireTransfer).returning();
    return wireTransfer;
  }

  async updateWireTransferStatus(id: number, status: string, confirmationNumber?: string): Promise<WireTransfer> {
    await db
      .update(wireTransfers)
      .set({
        status,
        confirmationNumber,
      })
      .where(eq(wireTransfers.id, id));
    const [wireTransfer] = await db.select().from(wireTransfers).where(eq(wireTransfers.id, id));
    return wireTransfer;
  }

  async confirmWireTransferFeePayment(id: number, adminUserId: number, feeTransactionId?: string): Promise<WireTransfer> {
    await db
      .update(wireTransfers)
      .set({
        feePaymentConfirmed: true,
        feeTransactionId,
        adminUserId,
      })
      .where(eq(wireTransfers.id, id));
    const [wireTransfer] = await db.select().from(wireTransfers).where(eq(wireTransfers.id, id));
    return wireTransfer;
  }

  async processWireTransfer(id: number): Promise<WireTransfer> {
    await db
      .update(wireTransfers)
      .set({
        status: "completed",
        processedAt: new Date(),
      })
      .where(eq(wireTransfers.id, id));
    const [wireTransfer] = await db.select().from(wireTransfers).where(eq(wireTransfers.id, id));
    return wireTransfer;
  }

  // Crypto wallet methods
  async getUserCryptoWallets(userId: number): Promise<CryptoWallet[]> {
    return await db.select().from(cryptoWallets).where(eq(cryptoWallets.userId, userId));
  }

  async getCryptoWallet(id: number): Promise<CryptoWallet | undefined> {
    const [wallet] = await db.select().from(cryptoWallets).where(eq(cryptoWallets.id, id));
    return wallet || undefined;
  }

  async getCryptoWalletByAddress(address: string): Promise<CryptoWallet | undefined> {
    const [wallet] = await db.select().from(cryptoWallets).where(eq(cryptoWallets.walletAddress, address));
    return wallet || undefined;
  }

  async createCryptoWallet(insertWallet: InsertCryptoWallet): Promise<CryptoWallet> {
    const [wallet] = await db.insert(cryptoWallets).values(insertWallet).returning();
    return wallet;
  }

  async updateCryptoWalletBalance(id: number, newBalance: string): Promise<void> {
    await db
      .update(cryptoWallets)
      .set({ balance: newBalance })
      .where(eq(cryptoWallets.id, id));
  }

  // Crypto transaction methods
  async getUserCryptoTransactions(userId: number, limit = 50, offset = 0): Promise<CryptoTransaction[]> {
    return await db
      .select()
      .from(cryptoTransactions)
      .where(eq(cryptoTransactions.userId, userId))
      .orderBy(desc(cryptoTransactions.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getCryptoTransaction(id: number): Promise<CryptoTransaction | undefined> {
    const [transaction] = await db.select().from(cryptoTransactions).where(eq(cryptoTransactions.id, id));
    return transaction || undefined;
  }

  async createCryptoTransaction(insertTransaction: InsertCryptoTransaction): Promise<CryptoTransaction> {
    const [transaction] = await db.insert(cryptoTransactions).values(insertTransaction).returning();
    return transaction;
  }

  async updateCryptoTransactionStatus(id: number, status: string, transactionHash?: string, confirmations?: number): Promise<CryptoTransaction> {
    await db
      .update(cryptoTransactions)
      .set({
        status,
        transactionHash,
        confirmations,
      })
      .where(eq(cryptoTransactions.id, id));
    const [transaction] = await db.select().from(cryptoTransactions).where(eq(cryptoTransactions.id, id));
    return transaction;
  }

  // Admin methods
  async getAllUsers(limit = 50, offset = 0): Promise<User[]> {
    return await db
      .select()
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async updateUserRole(userId: number, role: string): Promise<User> {
    await db
      .update(users)
      .set({ role })
      .where(eq(users.id, userId));
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    return user;
  }

  async updateUserStatus(userId: number, status: string): Promise<User> {
    await db
      .update(users)
      .set({ status })
      .where(eq(users.id, userId));
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    return user;
  }

  async updateUserCardPermissions(userId: number, permissions: {
    cardOrderingEnabled?: boolean;
    cardManagementEnabled?: boolean;
    cardLockUnlockEnabled?: boolean;
    cardLimitsEnabled?: boolean;
  }): Promise<User> {
    await db
      .update(users)
      .set(permissions)
      .where(eq(users.id, userId));
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    return user;
  }

  async getAllTransactions(limit = 50, offset = 0): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .orderBy(desc(transactions.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getAllWireTransfers(limit = 50, offset = 0): Promise<WireTransfer[]> {
    return await db
      .select()
      .from(wireTransfers)
      .orderBy(desc(wireTransfers.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getAllCryptoTransactions(limit = 50, offset = 0): Promise<CryptoTransaction[]> {
    return await db
      .select()
      .from(cryptoTransactions)
      .orderBy(desc(cryptoTransactions.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async createAdminLog(insertLog: InsertAdminLog): Promise<AdminLog> {
    const [log] = await db.insert(adminLogs).values(insertLog).returning();
    return log;
  }

  async getAdminLogs(limit = 50, offset = 0): Promise<AdminLog[]> {
    return await db
      .select()
      .from(adminLogs)
      .orderBy(desc(adminLogs.createdAt))
      .limit(limit)
      .offset(offset);
  }

  // Third-party payment notice methods
  async getWireTransferNotices(wireTransferId: number): Promise<ThirdPartyPaymentNotice[]> {
    return await db.select().from(thirdPartyPaymentNotices).where(eq(thirdPartyPaymentNotices.wireTransferId, wireTransferId));
  }

  async getAllPaymentNotices(limit = 50, offset = 0): Promise<ThirdPartyPaymentNotice[]> {
    return await db
      .select()
      .from(thirdPartyPaymentNotices)
      .orderBy(desc(thirdPartyPaymentNotices.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getPaymentNotice(id: number): Promise<ThirdPartyPaymentNotice | undefined> {
    const [notice] = await db.select().from(thirdPartyPaymentNotices).where(eq(thirdPartyPaymentNotices.id, id));
    return notice || undefined;
  }

  async createPaymentNotice(insertNotice: InsertThirdPartyPaymentNotice): Promise<ThirdPartyPaymentNotice> {
    const [notice] = await db.insert(thirdPartyPaymentNotices).values(insertNotice).returning();
    return notice;
  }

  async updatePaymentNoticeStatus(id: number, status: string, adminNotes?: string, approvedBy?: number): Promise<ThirdPartyPaymentNotice> {
    await db
      .update(thirdPartyPaymentNotices)
      .set({
        status,
        adminNotes,
        approvedBy,
        updatedAt: new Date(),
      })
      .where(eq(thirdPartyPaymentNotices.id, id));
    const [notice] = await db.select().from(thirdPartyPaymentNotices).where(eq(thirdPartyPaymentNotices.id, id));
    return notice;
  }

  async getNoticeTemplates(): Promise<ThirdPartyPaymentNotice[]> {
    return await db.select().from(thirdPartyPaymentNotices).where(eq(thirdPartyPaymentNotices.isTemplate, true));
  }

  async createNoticeTemplate(insertTemplate: InsertThirdPartyPaymentNotice): Promise<ThirdPartyPaymentNotice> {
    const [template] = await db.insert(thirdPartyPaymentNotices).values({ ...insertTemplate, isTemplate: true }).returning();
    return template;
  }

  // System settings methods
  async getSystemSettings(category?: string): Promise<SystemSetting[]> {
    if (category) {
      return await db.select().from(systemSettings).where(eq(systemSettings.category, category));
    }
    return await db.select().from(systemSettings);
  }

  async getSystemSetting(key: string): Promise<SystemSetting | undefined> {
    const [setting] = await db.select().from(systemSettings).where(eq(systemSettings.key, key));
    return setting || undefined;
  }

  async updateSystemSetting(key: string, value: string, updatedBy: number): Promise<SystemSetting> {
    await db
      .update(systemSettings)
      .set({
        value: value,
        updatedBy,
        updatedAt: new Date(),
      })
      .where(eq(systemSettings.key, key));
    const [setting] = await db.select().from(systemSettings).where(eq(systemSettings.key, key));
    return setting;
  }

  async createSystemSetting(insertSetting: InsertSystemSetting): Promise<SystemSetting> {
    const [setting] = await db.insert(systemSettings).values(insertSetting).returning();
    return setting;
  }

  // Payment provider methods
  async getPaymentProviders(isActive?: boolean): Promise<PaymentProvider[]> {
    if (isActive !== undefined) {
      return await db.select().from(paymentProviders).where(eq(paymentProviders.isActive, isActive));
    }
    return await db.select().from(paymentProviders);
  }

  async getPaymentProvider(id: number): Promise<PaymentProvider | undefined> {
    const [provider] = await db.select().from(paymentProviders).where(eq(paymentProviders.id, id));
    return provider || undefined;
  }

  async getPaymentProviderByType(providerType: string): Promise<PaymentProvider | undefined> {
    const [provider] = await db.select().from(paymentProviders).where(eq(paymentProviders.providerType, providerType));
    return provider || undefined;
  }

  async createPaymentProvider(insertProvider: InsertPaymentProvider): Promise<PaymentProvider> {
    const [provider] = await db.insert(paymentProviders).values(insertProvider).returning();
    return provider;
  }

  async updatePaymentProvider(id: number, updateData: Partial<InsertPaymentProvider>): Promise<PaymentProvider> {
    await db
      .update(paymentProviders)
      .set({
        ...updateData,
        updatedAt: new Date(),
      })
      .where(eq(paymentProviders.id, id));
    const [provider] = await db.select().from(paymentProviders).where(eq(paymentProviders.id, id));
    return provider;
  }

  // Payment transaction methods
  async getUserPaymentTransactions(userId: number, limit = 50, offset = 0): Promise<PaymentTransaction[]> {
    return await db
      .select()
      .from(paymentTransactions)
      .where(eq(paymentTransactions.userId, userId))
      .orderBy(desc(paymentTransactions.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getPaymentTransaction(id: number): Promise<PaymentTransaction | undefined> {
    const [transaction] = await db.select().from(paymentTransactions).where(eq(paymentTransactions.id, id));
    return transaction || undefined;
  }

  async createPaymentTransaction(insertTransaction: InsertPaymentTransaction): Promise<PaymentTransaction> {
    const [transaction] = await db.insert(paymentTransactions).values(insertTransaction).returning();
    return transaction;
  }

  async updatePaymentTransactionStatus(id: number, status: string, providerTransactionId?: string, adminNotes?: string): Promise<PaymentTransaction> {
    await db
      .update(paymentTransactions)
      .set({
        status,
        providerTransactionId,
        adminNotes,
        processedAt: new Date(),
      })
      .where(eq(paymentTransactions.id, id));
    const [transaction] = await db.select().from(paymentTransactions).where(eq(paymentTransactions.id, id));
    return transaction;
  }

  async getAllPaymentTransactions(limit = 50, offset = 0): Promise<PaymentTransaction[]> {
    return await db
      .select()
      .from(paymentTransactions)
      .orderBy(desc(paymentTransactions.createdAt))
      .limit(limit)
      .offset(offset);
  }

  // Admin approval methods implementation
  async createAdminApproval(approval: InsertAdminApproval): Promise<AdminApproval> {
    const [created] = await db.insert(adminApprovals).values(approval).returning();
    return created;
  }

  async getAdminApproval(id: number): Promise<AdminApproval | undefined> {
    const [approval] = await db.select().from(adminApprovals).where(eq(adminApprovals.id, id));
    return approval || undefined;
  }

  async getPendingApprovals(): Promise<AdminApproval[]> {
    return await db.select().from(adminApprovals)
      .where(eq(adminApprovals.status, "pending"))
      .orderBy(desc(adminApprovals.createdAt));
  }

  async getUserPendingApprovals(userId: number): Promise<AdminApproval[]> {
    return await db.select().from(adminApprovals)
      .where(and(
        eq(adminApprovals.userId, userId),
        eq(adminApprovals.status, "pending")
      ))
      .orderBy(desc(adminApprovals.createdAt));
  }

  async updateAdminApproval(id: number, updateData: Partial<AdminApproval>): Promise<AdminApproval> {
    await db.update(adminApprovals).set({
      ...updateData,
      updatedAt: new Date()
    }).where(eq(adminApprovals.id, id));
    
    const [approval] = await db.select().from(adminApprovals).where(eq(adminApprovals.id, id));
    return approval;
  }

  async updateApprovalStatus(id: number, status: string, adminUserId: number, adminNotes?: string, rejectionReason?: string): Promise<AdminApproval> {
    const updateData: any = {
      status,
      adminUserId,
      updatedAt: new Date(),
    };

    if (adminNotes) updateData.adminNotes = adminNotes;
    if (rejectionReason) updateData.rejectionReason = rejectionReason;
    
    if (status === "approved") {
      updateData.approvedAt = new Date();
    } else if (status === "rejected") {
      updateData.rejectedAt = new Date();
    }

    await db.update(adminApprovals).set(updateData).where(eq(adminApprovals.id, id));
    
    const [approval] = await db.select().from(adminApprovals).where(eq(adminApprovals.id, id));
    return approval;
  }

  async createDepositWithdrawalLog(log: InsertDepositWithdrawalLog): Promise<DepositWithdrawalLog> {
    const [created] = await db.insert(depositWithdrawalLogs).values(log).returning();
    return created;
  }

  async getDepositWithdrawalLogs(userId?: number, limit = 50): Promise<DepositWithdrawalLog[]> {
    let query: any = db.select().from(depositWithdrawalLogs);
    
    if (userId) {
      query = query.where(eq(depositWithdrawalLogs.userId, userId));
    }
    
    return await query.orderBy(desc(depositWithdrawalLogs.createdAt)).limit(limit);
  }

  // Advanced Security Methods
  async getTwoFactorAuth(userId: number): Promise<TwoFactorAuth | undefined> {
    const [row] = await db.select().from(twoFactorAuth).where(eq(twoFactorAuth.userId, userId));
    return row || undefined;
  }

  async createTwoFactorAuth(data: InsertTwoFactorAuth): Promise<TwoFactorAuth> {
    const [row] = await db.insert(twoFactorAuth).values(data).returning();
    return row;
  }

  async updateTwoFactorAuth(userId: number, data: Partial<InsertTwoFactorAuth>): Promise<TwoFactorAuth> {
    await db.update(twoFactorAuth).set(data).where(eq(twoFactorAuth.userId, userId));
    const [row] = await db.select().from(twoFactorAuth).where(eq(twoFactorAuth.userId, userId));
    return row;
  }

  async createSmsVerification(data: InsertSmsVerification): Promise<SmsVerification> {
    const [row] = await db.insert(smsVerifications).values(coerceDates(data, ["expiresAt"])).returning();
    return row;
  }

  async verifySmsCode(userId: number, code: string, purpose: string): Promise<boolean> {
    const [row] = await db
      .select()
      .from(smsVerifications)
      .where(and(eq(smsVerifications.code, code), eq(smsVerifications.purpose, purpose)))
      .orderBy(desc(smsVerifications.createdAt))
      .limit(1);
    if (!row || row.isUsed) return false;
    if (row.userId !== null && row.userId !== undefined && row.userId !== userId) return false;
    if (row.expiresAt && new Date(row.expiresAt) < new Date()) return false;
    await db.update(smsVerifications).set({ isUsed: true }).where(eq(smsVerifications.id, row.id));
    return true;
  }

  async createSecurityLog(data: InsertSecurityLog): Promise<SecurityLog> {
    const [row] = await db.insert(securityLogs).values(data).returning();
    return row;
  }

  async getUserPasskeys(userId: number): Promise<Passkey[]> {
    return await db.select().from(passkeys).where(eq(passkeys.userId, userId));
  }

  async getPasskeyByCredentialId(credentialId: string): Promise<Passkey | undefined> {
    const [row] = await db.select().from(passkeys).where(eq(passkeys.credentialId, credentialId));
    return row || undefined;
  }

  async createPasskey(data: InsertPasskey): Promise<Passkey> {
    const [row] = await db.insert(passkeys).values(data).returning();
    return row;
  }

  async updatePasskeyCounter(id: number, counter: number): Promise<void> {
    await db.update(passkeys).set({ counter }).where(eq(passkeys.id, id));
  }

  async deleteUserPasskeys(userId: number): Promise<void> {
    await db.delete(passkeys).where(eq(passkeys.userId, userId));
  }

  async getUserSecurityLogs(userId: number, limit = 50): Promise<SecurityLog[]> {
    return await db
      .select()
      .from(securityLogs)
      .where(eq(securityLogs.userId, userId))
      .orderBy(desc(securityLogs.createdAt))
      .limit(limit);
  }

  // Loan Management Methods
  async getUserLoans(userId: number): Promise<Loan[]> {
    return await db.select().from(loans).where(eq(loans.userId, userId)).orderBy(desc(loans.createdAt));
  }

  async getLoan(id: number): Promise<Loan | undefined> {
    const [row] = await db.select().from(loans).where(eq(loans.id, id));
    return row || undefined;
  }

  async createLoan(data: InsertLoan): Promise<Loan> {
    const [row] = await db
      .insert(loans)
      .values(coerceDates(data, ["nextPaymentDate", "applicationDate", "approvalDate", "disbursementDate"]))
      .returning();
    return row;
  }

  async updateLoan(id: number, data: Partial<InsertLoan>): Promise<Loan> {
    await db
      .update(loans)
      .set(coerceDates(data, ["nextPaymentDate", "applicationDate", "approvalDate", "disbursementDate"]))
      .where(eq(loans.id, id));
    const [row] = await db.select().from(loans).where(eq(loans.id, id));
    return row;
  }

  async getLoanPayments(loanId: number): Promise<LoanPayment[]> {
    return await db.select().from(loanPayments).where(eq(loanPayments.loanId, loanId)).orderBy(desc(loanPayments.paymentDate));
  }

  async createLoanPayment(data: InsertLoanPayment): Promise<LoanPayment> {
    const [row] = await db.insert(loanPayments).values(coerceDates(data, ["paymentDate"])).returning();
    return row;
  }

  // Credit Card Management Methods
  async getUserCreditCards(userId: number): Promise<CreditCard[]> {
    return await db.select().from(creditCards).where(eq(creditCards.userId, userId)).orderBy(desc(creditCards.createdAt));
  }

  async getCreditCard(id: number): Promise<CreditCard | undefined> {
    const [row] = await db.select().from(creditCards).where(eq(creditCards.id, id));
    return row || undefined;
  }

  async createCreditCard(data: InsertCreditCard): Promise<CreditCard> {
    const [row] = await db.insert(creditCards).values(coerceDates(data, ["expiryDate"])).returning();
    return row;
  }

  async updateCreditCard(id: number, data: Partial<InsertCreditCard>): Promise<CreditCard> {
    await db.update(creditCards).set(coerceDates(data, ["expiryDate"])).where(eq(creditCards.id, id));
    const [row] = await db.select().from(creditCards).where(eq(creditCards.id, id));
    return row;
  }

  async getCreditCardTransactions(cardId: number, limit = 50): Promise<CreditCardTransaction[]> {
    return await db
      .select()
      .from(creditCardTransactions)
      .where(eq(creditCardTransactions.cardId, cardId))
      .orderBy(desc(creditCardTransactions.transactionDate))
      .limit(limit);
  }

  async createCreditCardTransaction(data: InsertCreditCardTransaction): Promise<CreditCardTransaction> {
    const [row] = await db.insert(creditCardTransactions).values(coerceDates(data, ["transactionDate"])).returning();
    return row;
  }

  // Investment Portfolio Methods
  async getUserInvestments(userId: number): Promise<Investment[]> {
    return await db.select().from(investments).where(eq(investments.userId, userId)).orderBy(desc(investments.createdAt));
  }

  async getInvestment(id: number): Promise<Investment | undefined> {
    const [row] = await db.select().from(investments).where(eq(investments.id, id));
    return row || undefined;
  }

  async createInvestment(data: InsertInvestment): Promise<Investment> {
    const [row] = await db.insert(investments).values(data).returning();
    return row;
  }

  async updateInvestment(id: number, data: Partial<InsertInvestment>): Promise<Investment> {
    await db.update(investments).set(data).where(eq(investments.id, id));
    const [row] = await db.select().from(investments).where(eq(investments.id, id));
    return row;
  }

  async getUserPortfolioHistory(userId: number, limit = 50): Promise<PortfolioHistory[]> {
    return await db
      .select()
      .from(portfolioHistory)
      .where(eq(portfolioHistory.userId, userId))
      .orderBy(desc(portfolioHistory.recordDate))
      .limit(limit);
  }

  async getPortfolioHistory(userId: number, limit = 50): Promise<PortfolioHistory[]> {
    return this.getUserPortfolioHistory(userId, limit);
  }

  async createPortfolioHistory(data: InsertPortfolioHistory): Promise<PortfolioHistory> {
    const [row] = await db.insert(portfolioHistory).values(coerceDates(data, ["recordDate"])).returning();
    return row;
  }

  // Financial Health & Goals Methods
  async getFinancialHealthScore(userId: number): Promise<FinancialHealthScore | undefined> {
    const [row] = await db.select().from(financialHealthScore).where(eq(financialHealthScore.userId, userId));
    return row || undefined;
  }

  async createFinancialHealthScore(data: InsertFinancialHealthScore): Promise<FinancialHealthScore> {
    const [row] = await db.insert(financialHealthScore).values(coerceDates(data, ["lastCalculated"])).returning();
    return row;
  }

  async updateFinancialHealthScore(userId: number, data: Partial<InsertFinancialHealthScore>): Promise<FinancialHealthScore> {
    await db.update(financialHealthScore).set(coerceDates(data, ["lastCalculated"])).where(eq(financialHealthScore.userId, userId));
    const [row] = await db.select().from(financialHealthScore).where(eq(financialHealthScore.userId, userId));
    return row;
  }

  async getUserFinancialGoals(userId: number): Promise<FinancialGoal[]> {
    return await db.select().from(financialGoals).where(eq(financialGoals.userId, userId)).orderBy(desc(financialGoals.createdAt));
  }

  async getFinancialGoal(id: number): Promise<FinancialGoal | undefined> {
    const [row] = await db.select().from(financialGoals).where(eq(financialGoals.id, id));
    return row || undefined;
  }

  async createFinancialGoal(data: InsertFinancialGoal): Promise<FinancialGoal> {
    const values: any = { ...data };
    delete values.updatedAt;
    const [row] = await db.insert(financialGoals).values(coerceDates(values, ["targetDate"])).returning();
    return row;
  }

  async updateFinancialGoal(id: number, data: Partial<InsertFinancialGoal>): Promise<FinancialGoal> {
    const values: any = { ...data };
    delete values.updatedAt;
    await db.update(financialGoals).set(coerceDates(values, ["targetDate"])).where(eq(financialGoals.id, id));
    const [row] = await db.select().from(financialGoals).where(eq(financialGoals.id, id));
    return row;
  }

  async getGoalContributions(goalId: number): Promise<GoalContribution[]> {
    return await db.select().from(goalContributions).where(eq(goalContributions.goalId, goalId)).orderBy(desc(goalContributions.contributionDate));
  }

  async createGoalContribution(data: InsertGoalContribution): Promise<GoalContribution> {
    const [row] = await db.insert(goalContributions).values(coerceDates(data, ["contributionDate"])).returning();
    return row;
  }

  // Gamified Learning Methods
  async getUserProgress(userId: number): Promise<UserProgress | undefined> {
    const [row] = await db.select().from(userProgress).where(eq(userProgress.userId, userId));
    return row || undefined;
  }

  async createUserProgress(data: InsertUserProgress): Promise<UserProgress> {
    const [row] = await db.insert(userProgress).values(coerceDates(data, ["lastActivity"])).returning();
    return row;
  }

  async updateUserProgress(userId: number, data: Partial<InsertUserProgress>): Promise<UserProgress> {
    await db.update(userProgress).set(data).where(eq(userProgress.userId, userId));
    const [row] = await db.select().from(userProgress).where(eq(userProgress.userId, userId));
    return row;
  }

  async getTutorials(category?: string): Promise<Tutorial[]> {
    if (category) {
      return await db.select().from(tutorials).where(eq(tutorials.category, category)).orderBy(asc(tutorials.order));
    }
    return await db.select().from(tutorials).orderBy(asc(tutorials.order));
  }

  async getAllTutorials(category?: string): Promise<Tutorial[]> {
    return this.getTutorials(category);
  }

  async getTutorial(id: number): Promise<Tutorial | undefined> {
    const [row] = await db.select().from(tutorials).where(eq(tutorials.id, id));
    return row || undefined;
  }

  async createTutorial(data: InsertTutorial): Promise<Tutorial> {
    const [row] = await db.insert(tutorials).values(data).returning();
    return row;
  }

  async getLeaderboard(limit = 10): Promise<any[]> {
    const rows = await db
      .select()
      .from(userProgress)
      .orderBy(desc(userProgress.totalPoints))
      .limit(limit);
    const result: any[] = [];
    for (const r of rows) {
      const [u] = await db.select().from(users).where(eq(users.id, r.userId));
      result.push({
        ...r,
        username: u?.username ?? null,
        firstName: u?.firstName ?? null,
        lastName: u?.lastName ?? null,
        name: u ? `${u.firstName} ${u.lastName}` : "Unknown",
      });
    }
    return result;
  }

  // AI-Powered Insights Methods
  async getUserSpendingInsights(userId: number, limit = 50): Promise<SpendingInsight[]> {
    return await db
      .select()
      .from(spendingInsights)
      .where(eq(spendingInsights.userId, userId))
      .orderBy(desc(spendingInsights.createdAt))
      .limit(limit);
  }

  async getSpendingInsights(userId: number, limit = 50): Promise<SpendingInsight[]> {
    return this.getUserSpendingInsights(userId, limit);
  }

  async createSpendingInsight(data: InsertSpendingInsight): Promise<SpendingInsight> {
    const [row] = await db.insert(spendingInsights).values(data).returning();
    return row;
  }

  async getUserAiRecommendations(userId: number, limit = 50): Promise<AiRecommendation[]> {
    return await db
      .select()
      .from(aiRecommendations)
      .where(eq(aiRecommendations.userId, userId))
      .orderBy(desc(aiRecommendations.createdAt))
      .limit(limit);
  }

  async getAiRecommendations(userId: number, limit = 50): Promise<AiRecommendation[]> {
    return this.getUserAiRecommendations(userId, limit);
  }

  async createAiRecommendation(data: InsertAiRecommendation): Promise<AiRecommendation> {
    const [row] = await db.insert(aiRecommendations).values(coerceDates(data, ["expiresAt"])).returning();
    return row;
  }

  async updateAiRecommendation(id: number, data: Partial<InsertAiRecommendation>): Promise<AiRecommendation> {
    await db.update(aiRecommendations).set(data).where(eq(aiRecommendations.id, id));
    const [row] = await db.select().from(aiRecommendations).where(eq(aiRecommendations.id, id));
    return row;
  }
}

export const storage = new DatabaseStorage();