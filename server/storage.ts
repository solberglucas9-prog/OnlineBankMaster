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
  type ProfileUpdateData,
  type PaymentProvider,
  type InsertPaymentProvider,
  type PaymentTransaction,
  type InsertPaymentTransaction
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte } from "drizzle-orm";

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
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUserLastLogin(id: number): Promise<void> {
    await db
      .update(users)
      .set({ lastLogin: new Date() })
      .where(eq(users.id, id));
  }

  async updateUserProfile(id: number, profileData: ProfileUpdateData): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        email: profileData.email,
        phone: profileData.phone,
        address: profileData.address,
        updatedAt: new Date()
      })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateUserPassword(id: number, hashedPassword: string): Promise<void> {
    await db
      .update(users)
      .set({ 
        password: hashedPassword,
        updatedAt: new Date()
      })
      .where(eq(users.id, id));
  }

  // Account methods
  async getUserAccounts(userId: number): Promise<Account[]> {
    return await db
      .select()
      .from(accounts)
      .where(eq(accounts.userId, userId))
      .orderBy(desc(accounts.createdAt));
  }

  async getAccount(id: number): Promise<Account | undefined> {
    const [account] = await db.select().from(accounts).where(eq(accounts.id, id));
    return account || undefined;
  }

  async createAccount(insertAccount: InsertAccount): Promise<Account> {
    const [account] = await db
      .insert(accounts)
      .values(insertAccount)
      .returning();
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
        .select({
          id: transactions.id,
          fromAccountId: transactions.fromAccountId,
          toAccountId: transactions.toAccountId,
          amount: transactions.amount,
          type: transactions.type,
          description: transactions.description,
          status: transactions.status,
          reference: transactions.reference,
          createdAt: transactions.createdAt,
        })
        .from(transactions)
        .leftJoin(accounts, eq(transactions.fromAccountId, accounts.id))
        .where(
          and(
            eq(accounts.userId, userId),
            eq(transactions.fromAccountId, accountId)
          )
        )
        .orderBy(desc(transactions.createdAt))
        .limit(limit)
        .offset(offset);
    }

    return await db
      .select({
        id: transactions.id,
        fromAccountId: transactions.fromAccountId,
        toAccountId: transactions.toAccountId,
        amount: transactions.amount,
        type: transactions.type,
        description: transactions.description,
        status: transactions.status,
        reference: transactions.reference,
        createdAt: transactions.createdAt,
      })
      .from(transactions)
      .leftJoin(accounts, eq(transactions.fromAccountId, accounts.id))
      .where(eq(accounts.userId, userId))
      .orderBy(desc(transactions.createdAt))
      .limit(limit)
      .offset(offset);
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
    const [transaction] = await db
      .insert(transactions)
      .values(insertTransaction)
      .returning();
    return transaction;
  }

  async processTransfer(transferData: InsertTransaction): Promise<Transaction> {
    return await db.transaction(async (tx) => {
      // Create the transaction record
      const [transaction] = await tx
        .insert(transactions)
        .values(transferData)
        .returning();

      // Update source account balance
      if (transferData.fromAccountId) {
        const [fromAccount] = await tx
          .select()
          .from(accounts)
          .where(eq(accounts.id, transferData.fromAccountId));
        
        const newFromBalance = (parseFloat(fromAccount.balance) - parseFloat(transferData.amount)).toFixed(2);
        await tx
          .update(accounts)
          .set({ balance: newFromBalance })
          .where(eq(accounts.id, transferData.fromAccountId));
      }

      // Update destination account balance
      if (transferData.toAccountId) {
        const [toAccount] = await tx
          .select()
          .from(accounts)
          .where(eq(accounts.id, transferData.toAccountId));
        
        const newToBalance = (parseFloat(toAccount.balance) + parseFloat(transferData.amount)).toFixed(2);
        await tx
          .update(accounts)
          .set({ balance: newToBalance })
          .where(eq(accounts.id, transferData.toAccountId));
      }

      return transaction;
    });
  }

  // Payee methods
  async getUserPayees(userId: number): Promise<Payee[]> {
    return await db
      .select()
      .from(payees)
      .where(eq(payees.userId, userId))
      .orderBy(desc(payees.createdAt));
  }

  async getPayee(id: number): Promise<Payee | undefined> {
    const [payee] = await db.select().from(payees).where(eq(payees.id, id));
    return payee || undefined;
  }

  async createPayee(insertPayee: InsertPayee): Promise<Payee> {
    const [payee] = await db
      .insert(payees)
      .values(insertPayee)
      .returning();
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
        scheduledDate: billPayments.scheduledDate,
        status: billPayments.status,
        reference: billPayments.reference,
        createdAt: billPayments.createdAt,
        payee: {
          id: payees.id,
          name: payees.name,
          category: payees.category,
          accountNumber: payees.accountNumber
        }
      })
      .from(billPayments)
      .leftJoin(payees, eq(billPayments.payeeId, payees.id))
      .where(eq(billPayments.userId, userId))
      .orderBy(desc(billPayments.createdAt));
  }

  async createBillPayment(insertBillPayment: InsertBillPayment): Promise<BillPayment> {
    const [billPayment] = await db
      .insert(billPayments)
      .values(insertBillPayment)
      .returning();
    return billPayment;
  }

  // Wire transfer methods
  async getUserWireTransfers(userId: number): Promise<WireTransfer[]> {
    return await db
      .select()
      .from(wireTransfers)
      .where(eq(wireTransfers.userId, userId))
      .orderBy(desc(wireTransfers.createdAt));
  }

  async getWireTransfer(id: number): Promise<WireTransfer | undefined> {
    const [wireTransfer] = await db
      .select()
      .from(wireTransfers)
      .where(eq(wireTransfers.id, id));
    return wireTransfer || undefined;
  }

  async createWireTransfer(insertWireTransfer: InsertWireTransfer): Promise<WireTransfer> {
    const [wireTransfer] = await db
      .insert(wireTransfers)
      .values(insertWireTransfer)
      .returning();
    return wireTransfer;
  }

  async updateWireTransferStatus(id: number, status: string, confirmationNumber?: string): Promise<WireTransfer> {
    const updateData: any = { 
      status, 
      updatedAt: new Date(),
      processedAt: status === 'completed' ? new Date() : undefined
    };
    
    if (confirmationNumber) {
      updateData.confirmationNumber = confirmationNumber;
    }

    const [wireTransfer] = await db
      .update(wireTransfers)
      .set(updateData)
      .where(eq(wireTransfers.id, id))
      .returning();
    return wireTransfer;
  }

  async confirmWireTransferFeePayment(id: number, adminUserId: number, feeTransactionId?: string): Promise<WireTransfer> {
    const [wireTransfer] = await db
      .update(wireTransfers)
      .set({
        feePaymentStatus: 'confirmed',
        feeConfirmedBy: adminUserId,
        feeConfirmedAt: new Date(),
        feeTransactionId: feeTransactionId || undefined,
        status: 'fee_confirmed',
        updatedAt: new Date()
      })
      .where(eq(wireTransfers.id, id))
      .returning();
    return wireTransfer;
  }

  async processWireTransfer(id: number): Promise<WireTransfer> {
    // Only process if fee is confirmed
    const wireTransfer = await this.getWireTransfer(id);
    if (!wireTransfer) {
      throw new Error('Wire transfer not found');
    }
    
    if (wireTransfer.feePaymentStatus !== 'confirmed') {
      throw new Error('Cannot process wire transfer until fee payment is confirmed by admin');
    }

    const [updatedTransfer] = await db
      .update(wireTransfers)
      .set({
        status: 'processing',
        processedAt: new Date(),
        updatedAt: new Date()
      })
      .where(eq(wireTransfers.id, id))
      .returning();
    
    return updatedTransfer;
  }

  // Crypto wallet methods
  async getUserCryptoWallets(userId: number): Promise<CryptoWallet[]> {
    return await db
      .select()
      .from(cryptoWallets)
      .where(eq(cryptoWallets.userId, userId))
      .orderBy(desc(cryptoWallets.createdAt));
  }

  async getCryptoWallet(id: number): Promise<CryptoWallet | undefined> {
    const [wallet] = await db
      .select()
      .from(cryptoWallets)
      .where(eq(cryptoWallets.id, id));
    return wallet || undefined;
  }

  async getCryptoWalletByAddress(address: string): Promise<CryptoWallet | undefined> {
    const [wallet] = await db
      .select()
      .from(cryptoWallets)
      .where(eq(cryptoWallets.walletAddress, address));
    return wallet || undefined;
  }

  async createCryptoWallet(insertWallet: InsertCryptoWallet): Promise<CryptoWallet> {
    const [wallet] = await db
      .insert(cryptoWallets)
      .values(insertWallet)
      .returning();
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
    const [transaction] = await db
      .select()
      .from(cryptoTransactions)
      .where(eq(cryptoTransactions.id, id));
    return transaction || undefined;
  }

  async createCryptoTransaction(insertTransaction: InsertCryptoTransaction): Promise<CryptoTransaction> {
    const [transaction] = await db
      .insert(cryptoTransactions)
      .values(insertTransaction)
      .returning();
    return transaction;
  }

  async updateCryptoTransactionStatus(id: number, status: string, transactionHash?: string, confirmations?: number): Promise<CryptoTransaction> {
    const updateData: any = { 
      status, 
      updatedAt: new Date()
    };
    
    if (transactionHash) {
      updateData.transactionHash = transactionHash;
    }
    
    if (confirmations !== undefined) {
      updateData.confirmations = confirmations;
    }

    const [transaction] = await db
      .update(cryptoTransactions)
      .set(updateData)
      .where(eq(cryptoTransactions.id, id))
      .returning();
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
    const [user] = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserStatus(userId: number, status: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ status, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserCardPermissions(userId: number, permissions: {
    cardOrderingEnabled?: boolean;
    cardManagementEnabled?: boolean;
    cardLockUnlockEnabled?: boolean;
    cardLimitsEnabled?: boolean;
  }): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ 
        ...permissions,
        updatedAt: new Date() 
      })
      .where(eq(users.id, userId))
      .returning();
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
    const [log] = await db
      .insert(adminLogs)
      .values(insertLog)
      .returning();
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
    return await db
      .select()
      .from(thirdPartyPaymentNotices)
      .where(eq(thirdPartyPaymentNotices.wireTransferId, wireTransferId))
      .orderBy(desc(thirdPartyPaymentNotices.createdAt));
  }

  async getAllPaymentNotices(limit = 50, offset = 0): Promise<ThirdPartyPaymentNotice[]> {
    return await db
      .select()
      .from(thirdPartyPaymentNotices)
      .where(eq(thirdPartyPaymentNotices.isTemplate, false))
      .orderBy(desc(thirdPartyPaymentNotices.createdAt))
      .limit(limit)
      .offset(offset);
  }

  async getPaymentNotice(id: number): Promise<ThirdPartyPaymentNotice | undefined> {
    const [notice] = await db
      .select()
      .from(thirdPartyPaymentNotices)
      .where(eq(thirdPartyPaymentNotices.id, id));
    return notice || undefined;
  }

  async createPaymentNotice(insertNotice: InsertThirdPartyPaymentNotice): Promise<ThirdPartyPaymentNotice> {
    const [notice] = await db
      .insert(thirdPartyPaymentNotices)
      .values(insertNotice)
      .returning();
    return notice;
  }

  async updatePaymentNoticeStatus(id: number, status: string, adminNotes?: string, approvedBy?: number): Promise<ThirdPartyPaymentNotice> {
    const updateData: any = { 
      status, 
      updatedAt: new Date()
    };
    
    if (adminNotes) {
      updateData.adminNotes = adminNotes;
    }
    
    if (approvedBy) {
      updateData.approvedBy = approvedBy;
      updateData.approvedAt = new Date();
    }

    const [notice] = await db
      .update(thirdPartyPaymentNotices)
      .set(updateData)
      .where(eq(thirdPartyPaymentNotices.id, id))
      .returning();
    return notice;
  }

  async getNoticeTemplates(): Promise<ThirdPartyPaymentNotice[]> {
    return await db
      .select()
      .from(thirdPartyPaymentNotices)
      .where(eq(thirdPartyPaymentNotices.isTemplate, true))
      .orderBy(desc(thirdPartyPaymentNotices.createdAt));
  }

  async createNoticeTemplate(insertTemplate: InsertThirdPartyPaymentNotice): Promise<ThirdPartyPaymentNotice> {
    const [template] = await db
      .insert(thirdPartyPaymentNotices)
      .values({ ...insertTemplate, isTemplate: true })
      .returning();
    return template;
  }

  // System settings methods
  async getSystemSettings(category?: string): Promise<SystemSetting[]> {
    let query = db.select().from(systemSettings);
    
    if (category) {
      query = query.where(eq(systemSettings.category, category));
    }
    
    return await query.orderBy(systemSettings.category, systemSettings.settingKey);
  }

  async getSystemSetting(key: string): Promise<SystemSetting | undefined> {
    const [setting] = await db
      .select()
      .from(systemSettings)
      .where(eq(systemSettings.settingKey, key));
    return setting || undefined;
  }

  async updateSystemSetting(key: string, value: string, updatedBy: number): Promise<SystemSetting> {
    const [setting] = await db
      .update(systemSettings)
      .set({ 
        settingValue: value, 
        updatedBy,
        updatedAt: new Date()
      })
      .where(eq(systemSettings.settingKey, key))
      .returning();
    return setting;
  }

  async createSystemSetting(insertSetting: InsertSystemSetting): Promise<SystemSetting> {
    const [setting] = await db
      .insert(systemSettings)
      .values(insertSetting)
      .returning();
    return setting;
  }

  // Payment provider methods
  async getPaymentProviders(isActive?: boolean): Promise<PaymentProvider[]> {
    let query = db.select().from(paymentProviders);
    
    if (isActive !== undefined) {
      query = query.where(eq(paymentProviders.isActive, isActive));
    }
    
    return await query.orderBy(paymentProviders.providerType, paymentProviders.providerName);
  }

  async getPaymentProvider(id: number): Promise<PaymentProvider | undefined> {
    const [provider] = await db.select().from(paymentProviders).where(eq(paymentProviders.id, id));
    return provider || undefined;
  }

  async getPaymentProviderByType(providerType: string): Promise<PaymentProvider | undefined> {
    const [provider] = await db
      .select()
      .from(paymentProviders)
      .where(and(eq(paymentProviders.providerType, providerType), eq(paymentProviders.isActive, true)));
    return provider || undefined;
  }

  async createPaymentProvider(insertProvider: InsertPaymentProvider): Promise<PaymentProvider> {
    const [provider] = await db
      .insert(paymentProviders)
      .values(insertProvider)
      .returning();
    return provider;
  }

  async updatePaymentProvider(id: number, updateData: Partial<InsertPaymentProvider>): Promise<PaymentProvider> {
    const [provider] = await db
      .update(paymentProviders)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(paymentProviders.id, id))
      .returning();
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
    const [transaction] = await db
      .insert(paymentTransactions)
      .values(insertTransaction)
      .returning();
    return transaction;
  }

  async updatePaymentTransactionStatus(id: number, status: string, providerTransactionId?: string, adminNotes?: string): Promise<PaymentTransaction> {
    const updateData: any = { 
      status, 
      updatedAt: new Date()
    };
    
    if (providerTransactionId) {
      updateData.providerTransactionId = providerTransactionId;
    }
    
    if (adminNotes) {
      updateData.adminNotes = adminNotes;
    }
    
    if (status === 'completed') {
      updateData.completedAt = new Date();
    }

    const [transaction] = await db
      .update(paymentTransactions)
      .set(updateData)
      .where(eq(paymentTransactions.id, id))
      .returning();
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