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
  type ProfileUpdateData,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, gte, lte, and, sql, inArray } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(insertUser: InsertUser): Promise<User>;
  updateUserLastLogin(id: number): Promise<void>;
  updateUserProfile(id: number, profileData: ProfileUpdateData): Promise<User>;
  updateUserPassword(id: number, hashedPassword: string): Promise<void>;

  // Account methods
  getUserAccounts(userId: number): Promise<Account[]>;
  getAccount(id: number): Promise<Account | undefined>;
  createAccount(insertAccount: InsertAccount): Promise<Account>;
  updateAccountBalance(id: number, newBalance: string): Promise<void>;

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
  getUserBillPayments(userId: number): Promise<BillPayment[]>;
  createBillPayment(insertBillPayment: InsertBillPayment): Promise<BillPayment>;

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
    const result = await db.insert(users).values(insertUser);
    const userId = result[0].insertId;
    const [user] = await db.select().from(users).where(eq(users.id, userId));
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

  // Account methods
  async getUserAccounts(userId: number): Promise<Account[]> {
    return await db.select().from(accounts).where(eq(accounts.userId, userId));
  }

  async getAccount(id: number): Promise<Account | undefined> {
    const [account] = await db.select().from(accounts).where(eq(accounts.id, id));
    return account || undefined;
  }

  async createAccount(insertAccount: InsertAccount): Promise<Account> {
    const result = await db.insert(accounts).values(insertAccount);
    const accountId = result[0].insertId;
    const [account] = await db.select().from(accounts).where(eq(accounts.id, accountId));
    return account;
  }

  async updateAccountBalance(id: number, newBalance: string): Promise<void> {
    await db
      .update(accounts)
      .set({ balance: newBalance })
      .where(eq(accounts.id, id));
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
      const accountIds = userAccounts.map(acc => acc.id);
      
      if (accountIds.length === 0) {
        return [];
      }
      
      return await db
        .select()
        .from(transactions)
        .where(sql`${transactions.fromAccountId} = ANY(${accountIds})`)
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
    const result = await db.insert(transactions).values(insertTransaction);
    const transactionId = result[0].insertId;
    const [transaction] = await db.select().from(transactions).where(eq(transactions.id, transactionId));
    return transaction;
  }

  async processTransfer(transferData: InsertTransaction): Promise<Transaction> {
    const result = await db.insert(transactions).values(transferData);
    const transactionId = result[0].insertId;
    const [transaction] = await db.select().from(transactions).where(eq(transactions.id, transactionId));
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
    const result = await db.insert(payees).values(insertPayee);
    const payeeId = result[0].insertId;
    const [payee] = await db.select().from(payees).where(eq(payees.id, payeeId));
    return payee;
  }

  // Bill payment methods
  async getUserBillPayments(userId: number): Promise<BillPayment[]> {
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
        createdAt: billPayments.createdAt,
        payee: {
          id: payees.id,
          payeeName: payees.payeeName,
        },
      })
      .from(billPayments)
      .leftJoin(payees, eq(billPayments.payeeId, payees.id))
      .where(eq(billPayments.userId, userId))
      .orderBy(desc(billPayments.createdAt));
  }

  async createBillPayment(insertBillPayment: InsertBillPayment): Promise<BillPayment> {
    const result = await db.insert(billPayments).values(insertBillPayment);
    const billPaymentId = result[0].insertId;
    const [billPayment] = await db.select().from(billPayments).where(eq(billPayments.id, billPaymentId));
    return billPayment;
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
    const result = await db.insert(wireTransfers).values(insertWireTransfer);
    const wireTransferId = result[0].insertId;
    const [wireTransfer] = await db.select().from(wireTransfers).where(eq(wireTransfers.id, wireTransferId));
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
        feePaymentStatus: "paid",
        feeTransactionId,
        approvedBy: adminUserId,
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
    const [wallet] = await db.select().from(cryptoWallets).where(eq(cryptoWallets.address, address));
    return wallet || undefined;
  }

  async createCryptoWallet(insertWallet: InsertCryptoWallet): Promise<CryptoWallet> {
    const result = await db.insert(cryptoWallets).values(insertWallet);
    const walletId = result[0].insertId;
    const [wallet] = await db.select().from(cryptoWallets).where(eq(cryptoWallets.id, walletId));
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
    const result = await db.insert(cryptoTransactions).values(insertTransaction);
    const transactionId = result[0].insertId;
    const [transaction] = await db.select().from(cryptoTransactions).where(eq(cryptoTransactions.id, transactionId));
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
    const result = await db.insert(adminLogs).values(insertLog);
    const logId = result[0].insertId;
    const [log] = await db.select().from(adminLogs).where(eq(adminLogs.id, logId));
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
    const result = await db.insert(thirdPartyPaymentNotices).values(insertNotice);
    const noticeId = result[0].insertId;
    const [notice] = await db.select().from(thirdPartyPaymentNotices).where(eq(thirdPartyPaymentNotices.id, noticeId));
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
    const result = await db.insert(thirdPartyPaymentNotices).values({ ...insertTemplate, isTemplate: true });
    const templateId = result[0].insertId;
    const [template] = await db.select().from(thirdPartyPaymentNotices).where(eq(thirdPartyPaymentNotices.id, templateId));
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
    const [setting] = await db.select().from(systemSettings).where(eq(systemSettings.settingKey, key));
    return setting || undefined;
  }

  async updateSystemSetting(key: string, value: string, updatedBy: number): Promise<SystemSetting> {
    await db
      .update(systemSettings)
      .set({
        settingValue: value,
        updatedBy,
        updatedAt: new Date(),
      })
      .where(eq(systemSettings.settingKey, key));
    const [setting] = await db.select().from(systemSettings).where(eq(systemSettings.settingKey, key));
    return setting;
  }

  async createSystemSetting(insertSetting: InsertSystemSetting): Promise<SystemSetting> {
    const result = await db.insert(systemSettings).values(insertSetting);
    const settingId = result[0].insertId;
    const [setting] = await db.select().from(systemSettings).where(eq(systemSettings.id, settingId));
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
    const result = await db.insert(paymentProviders).values(insertProvider);
    const providerId = result[0].insertId;
    const [provider] = await db.select().from(paymentProviders).where(eq(paymentProviders.id, providerId));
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
    const result = await db.insert(paymentTransactions).values(insertTransaction);
    const transactionId = result[0].insertId;
    const [transaction] = await db.select().from(paymentTransactions).where(eq(paymentTransactions.id, transactionId));
    return transaction;
  }

  async updatePaymentTransactionStatus(id: number, status: string, providerTransactionId?: string, adminNotes?: string): Promise<PaymentTransaction> {
    await db
      .update(paymentTransactions)
      .set({
        status,
        providerTransactionId,
        adminNotes,
        updatedAt: new Date(),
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
}

export const storage = new DatabaseStorage();