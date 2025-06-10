import { mysqlTable, text, int, boolean, timestamp, decimal, varchar } from "drizzle-orm/mysql-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = mysqlTable("users", {
  id: int("id").primaryKey().autoincrement(),
  username: varchar("username", { length: 50 }).notNull().unique(),
  email: varchar("email", { length: 100 }).notNull().unique(),
  password: text("password").notNull(),
  firstName: varchar("first_name", { length: 50 }).notNull(),
  lastName: varchar("last_name", { length: 50 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  address: text("address"),
  twoFactorEnabled: boolean("two_factor_enabled").default(false),
  role: varchar("role", { length: 20 }).default("user").notNull(),
  status: varchar("status", { length: 20 }).default("active").notNull(),
  cardOrderingEnabled: boolean("card_ordering_enabled").default(true),
  cardManagementEnabled: boolean("card_management_enabled").default(true),
  cardLockUnlockEnabled: boolean("card_lock_unlock_enabled").default(true),
  cardLimitsEnabled: boolean("card_limits_enabled").default(true),
  lastLogin: timestamp("last_login"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const accounts = mysqlTable("accounts", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").references(() => users.id).notNull(),
  accountNumber: varchar("account_number", { length: 20 }).notNull().unique(),
  accountType: varchar("account_type", { length: 20 }).notNull(),
  accountName: varchar("account_name", { length: 100 }).notNull(),
  balance: decimal("balance", { precision: 15, scale: 2 }).notNull().default("0.00"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const transactions = mysqlTable("transactions", {
  id: int("id").primaryKey().autoincrement(),
  fromAccountId: int("from_account_id").references(() => accounts.id),
  toAccountId: int("to_account_id").references(() => accounts.id),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  type: varchar("type", { length: 20 }).notNull(),
  description: text("description").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("completed"),
  reference: varchar("reference", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const payees = mysqlTable("payees", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").references(() => users.id).notNull(),
  payeeName: varchar("payee_name", { length: 100 }).notNull(),
  payeeType: varchar("payee_type", { length: 20 }).notNull(),
  accountNumber: varchar("account_number", { length: 50 }),
  routingNumber: varchar("routing_number", { length: 20 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const billPayments = mysqlTable("bill_payments", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").references(() => users.id).notNull(),
  payeeId: int("payee_id").references(() => payees.id).notNull(),
  fromAccountId: int("from_account_id").references(() => accounts.id).notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  dueDate: timestamp("due_date").notNull(),
  description: text("description"),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const wireTransfers = mysqlTable("wire_transfers", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").references(() => users.id).notNull(),
  fromAccountId: int("from_account_id").references(() => accounts.id).notNull(),
  transferType: varchar("transfer_type", { length: 20 }).notNull(),
  recipientName: varchar("recipient_name", { length: 100 }).notNull(),
  recipientAccount: varchar("recipient_account", { length: 50 }).notNull(),
  recipientBank: varchar("recipient_bank", { length: 100 }).notNull(),
  recipientAddress: text("recipient_address"),
  swiftCode: varchar("swift_code", { length: 20 }),
  routingNumber: varchar("routing_number", { length: 20 }),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  transferFee: decimal("transfer_fee", { precision: 10, scale: 2 }).notNull().default("0.00"),
  purpose: text("purpose"),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  confirmationNumber: varchar("confirmation_number", { length: 50 }),
  feePaymentStatus: varchar("fee_payment_status", { length: 20 }).default("unpaid"),
  feeTransactionId: varchar("fee_transaction_id", { length: 50 }),
  approvedBy: int("approved_by").references(() => users.id),
  processedAt: timestamp("processed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cryptoWallets = mysqlTable("crypto_wallets", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").references(() => users.id).notNull(),
  cryptocurrency: varchar("cryptocurrency", { length: 10 }).notNull(),
  address: varchar("address", { length: 100 }).notNull().unique(),
  balance: decimal("balance", { precision: 20, scale: 8 }).notNull().default("0.00000000"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cryptoTransactions = mysqlTable("crypto_transactions", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").references(() => users.id).notNull(),
  walletId: int("wallet_id").references(() => cryptoWallets.id).notNull(),
  transactionType: varchar("transaction_type", { length: 20 }).notNull(),
  amount: decimal("amount", { precision: 20, scale: 8 }).notNull(),
  toAddress: varchar("to_address", { length: 100 }),
  fromAddress: varchar("from_address", { length: 100 }),
  transactionHash: varchar("transaction_hash", { length: 100 }),
  networkFee: decimal("network_fee", { precision: 20, scale: 8 }).default("0.00000000"),
  confirmations: int("confirmations").default(0),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const adminLogs = mysqlTable("admin_logs", {
  id: int("id").primaryKey().autoincrement(),
  adminId: int("admin_id").references(() => users.id).notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  targetType: varchar("target_type", { length: 50 }),
  targetId: int("target_id"),
  details: text("details"),
  ipAddress: varchar("ip_address", { length: 45 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const thirdPartyPaymentNotices = mysqlTable("third_party_payment_notices", {
  id: int("id").primaryKey().autoincrement(),
  wireTransferId: int("wire_transfer_id").references(() => wireTransfers.id),
  noticeType: varchar("notice_type", { length: 50 }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  message: text("message").notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }),
  paymentInstructions: text("payment_instructions"),
  expiresAt: timestamp("expires_at"),
  status: varchar("status", { length: 20 }).notNull().default("active"),
  adminNotes: text("admin_notes"),
  createdBy: int("created_by").references(() => users.id),
  approvedBy: int("approved_by").references(() => users.id),
  isTemplate: boolean("is_template").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const systemSettings = mysqlTable("system_settings", {
  id: int("id").primaryKey().autoincrement(),
  settingKey: varchar("setting_key", { length: 100 }).notNull().unique(),
  settingValue: text("setting_value").notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  description: text("description"),
  dataType: varchar("data_type", { length: 20 }).notNull().default("string"),
  isActive: boolean("is_active").default(true),
  createdBy: int("created_by").references(() => users.id),
  updatedBy: int("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const paymentProviders = mysqlTable("payment_providers", {
  id: int("id").primaryKey().autoincrement(),
  providerName: varchar("provider_name", { length: 100 }).notNull(),
  providerType: varchar("provider_type", { length: 50 }).notNull(),
  apiEndpoint: varchar("api_endpoint", { length: 255 }),
  apiKey: varchar("api_key", { length: 255 }),
  secretKey: varchar("secret_key", { length: 255 }),
  isActive: boolean("is_active").default(true),
  supportedCurrencies: text("supported_currencies"),
  minAmount: decimal("min_amount", { precision: 15, scale: 2 }),
  maxAmount: decimal("max_amount", { precision: 15, scale: 2 }),
  processingFee: decimal("processing_fee", { precision: 5, scale: 2 }),
  feeType: varchar("fee_type", { length: 20 }).notNull().default("fixed"),
  configuration: text("configuration"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const paymentTransactions = mysqlTable("payment_transactions", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("user_id").references(() => users.id).notNull(),
  providerId: int("provider_id").references(() => paymentProviders.id).notNull(),
  transactionType: varchar("transaction_type", { length: 20 }).notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 10 }).notNull().default("USD"),
  status: varchar("status", { length: 20 }).notNull().default("pending"),
  providerTransactionId: varchar("provider_transaction_id", { length: 100 }),
  description: text("description"),
  metadata: text("metadata"),
  adminNotes: text("admin_notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  accounts: many(accounts),
  transactions: many(transactions),
  payees: many(payees),
  billPayments: many(billPayments),
  wireTransfers: many(wireTransfers),
  cryptoWallets: many(cryptoWallets),
  cryptoTransactions: many(cryptoTransactions),
  adminLogs: many(adminLogs),
  paymentTransactions: many(paymentTransactions),
}));

export const accountsRelations = relations(accounts, ({ one, many }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
  fromTransactions: many(transactions, { relationName: "fromAccount" }),
  toTransactions: many(transactions, { relationName: "toAccount" }),
  billPayments: many(billPayments),
  wireTransfers: many(wireTransfers),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  fromAccount: one(accounts, {
    fields: [transactions.fromAccountId],
    references: [accounts.id],
    relationName: "fromAccount"
  }),
  toAccount: one(accounts, {
    fields: [transactions.toAccountId],
    references: [accounts.id],
    relationName: "toAccount"
  }),
}));

export const payeesRelations = relations(payees, ({ one, many }) => ({
  user: one(users, {
    fields: [payees.userId],
    references: [users.id],
  }),
  billPayments: many(billPayments),
}));

export const billPaymentsRelations = relations(billPayments, ({ one }) => ({
  user: one(users, {
    fields: [billPayments.userId],
    references: [users.id],
  }),
  payee: one(payees, {
    fields: [billPayments.payeeId],
    references: [payees.id],
  }),
  fromAccount: one(accounts, {
    fields: [billPayments.fromAccountId],
    references: [accounts.id],
  }),
}));

export const wireTransfersRelations = relations(wireTransfers, ({ one, many }) => ({
  user: one(users, {
    fields: [wireTransfers.userId],
    references: [users.id],
  }),
  fromAccount: one(accounts, {
    fields: [wireTransfers.fromAccountId],
    references: [accounts.id],
  }),
  approvedByUser: one(users, {
    fields: [wireTransfers.approvedBy],
    references: [users.id],
  }),
  notices: many(thirdPartyPaymentNotices),
}));

export const cryptoWalletsRelations = relations(cryptoWallets, ({ one, many }) => ({
  user: one(users, {
    fields: [cryptoWallets.userId],
    references: [users.id],
  }),
  transactions: many(cryptoTransactions),
}));

export const cryptoTransactionsRelations = relations(cryptoTransactions, ({ one }) => ({
  user: one(users, {
    fields: [cryptoTransactions.userId],
    references: [users.id],
  }),
  wallet: one(cryptoWallets, {
    fields: [cryptoTransactions.walletId],
    references: [cryptoWallets.id],
  }),
}));

export const adminLogsRelations = relations(adminLogs, ({ one }) => ({
  admin: one(users, {
    fields: [adminLogs.adminId],
    references: [users.id],
  }),
}));

export const thirdPartyPaymentNoticesRelations = relations(thirdPartyPaymentNotices, ({ one }) => ({
  wireTransfer: one(wireTransfers, {
    fields: [thirdPartyPaymentNotices.wireTransferId],
    references: [wireTransfers.id],
  }),
  createdByUser: one(users, {
    fields: [thirdPartyPaymentNotices.createdBy],
    references: [users.id],
  }),
  approvedByUser: one(users, {
    fields: [thirdPartyPaymentNotices.approvedBy],
    references: [users.id],
  }),
}));

export const systemSettingsRelations = relations(systemSettings, ({ one }) => ({
  createdByUser: one(users, {
    fields: [systemSettings.createdBy],
    references: [users.id],
  }),
  updatedByUser: one(users, {
    fields: [systemSettings.updatedBy],
    references: [users.id],
  }),
}));

export const paymentProvidersRelations = relations(paymentProviders, ({ many }) => ({
  transactions: many(paymentTransactions),
}));

export const paymentTransactionsRelations = relations(paymentTransactions, ({ one }) => ({
  user: one(users, {
    fields: [paymentTransactions.userId],
    references: [users.id],
  }),
  provider: one(paymentProviders, {
    fields: [paymentTransactions.providerId],
    references: [paymentProviders.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAccountSchema = createInsertSchema(accounts).omit({
  id: true,
  createdAt: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
});

export const insertPayeeSchema = createInsertSchema(payees).omit({
  id: true,
  createdAt: true,
});

export const insertBillPaymentSchema = createInsertSchema(billPayments).omit({
  id: true,
  createdAt: true,
});

export const insertWireTransferSchema = createInsertSchema(wireTransfers).omit({
  id: true,
  createdAt: true,
  processedAt: true,
});

export const insertCryptoWalletSchema = createInsertSchema(cryptoWallets).omit({
  id: true,
  createdAt: true,
});

export const insertCryptoTransactionSchema = createInsertSchema(cryptoTransactions).omit({
  id: true,
  createdAt: true,
});

export const insertAdminLogSchema = createInsertSchema(adminLogs).omit({
  id: true,
  createdAt: true,
});

export const insertThirdPartyPaymentNoticeSchema = createInsertSchema(thirdPartyPaymentNotices).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSystemSettingSchema = createInsertSchema(systemSettings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPaymentProviderSchema = createInsertSchema(paymentProviders).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPaymentTransactionSchema = createInsertSchema(paymentTransactions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export type Account = typeof accounts.$inferSelect;
export type InsertAccount = typeof accounts.$inferInsert;

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = typeof transactions.$inferInsert;

export type Payee = typeof payees.$inferSelect;
export type InsertPayee = typeof payees.$inferInsert;

export type BillPayment = typeof billPayments.$inferSelect;
export type InsertBillPayment = typeof billPayments.$inferInsert;

export type WireTransfer = typeof wireTransfers.$inferSelect;
export type InsertWireTransfer = typeof wireTransfers.$inferInsert;

export type CryptoWallet = typeof cryptoWallets.$inferSelect;
export type InsertCryptoWallet = typeof cryptoWallets.$inferInsert;

export type CryptoTransaction = typeof cryptoTransactions.$inferSelect;
export type InsertCryptoTransaction = typeof cryptoTransactions.$inferInsert;

export type AdminLog = typeof adminLogs.$inferSelect;
export type InsertAdminLog = typeof adminLogs.$inferInsert;

export type ThirdPartyPaymentNotice = typeof thirdPartyPaymentNotices.$inferSelect;
export type InsertThirdPartyPaymentNotice = typeof thirdPartyPaymentNotices.$inferInsert;

export type SystemSetting = typeof systemSettings.$inferSelect;
export type InsertSystemSetting = typeof systemSettings.$inferInsert;

export type PaymentProvider = typeof paymentProviders.$inferSelect;
export type InsertPaymentProvider = typeof paymentProviders.$inferInsert;

export type PaymentTransaction = typeof paymentTransactions.$inferSelect;
export type InsertPaymentTransaction = typeof paymentTransactions.$inferInsert;

// Profile update schema
export const profileUpdateSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export type ProfileUpdateData = z.infer<typeof profileUpdateSchema>;

// Admin schemas
export const adminUserUpdateSchema = z.object({
  userId: z.number(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  address: z.string().optional(),
  status: z.enum(["active", "suspended", "inactive"]),
  role: z.enum(["user", "admin", "super_admin"]),
});

export const adminWireTransferUpdateSchema = z.object({
  status: z.string(),
  confirmationNumber: z.string().optional(),
  adminNotes: z.string().optional(),
});

export const systemSettingUpdateSchema = z.object({
  settingValue: z.string(),
  updatedBy: z.number(),
});

export const adminNoticeUpdateSchema = z.object({
  status: z.string(),
  adminNotes: z.string().optional(),
  approvedBy: z.number().optional(),
});

export type AdminUserUpdateData = z.infer<typeof adminUserUpdateSchema>;
export type AdminWireTransferUpdateData = z.infer<typeof adminWireTransferUpdateSchema>;
export type SystemSettingUpdateData = z.infer<typeof systemSettingUpdateSchema>;
export type AdminNoticeUpdateData = z.infer<typeof adminNoticeUpdateSchema>;

// Additional validation schemas for routes
export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export const transferSchema = z.object({
  fromAccountId: z.number(),
  toAccountId: z.number(),
  amount: z.string(),
  description: z.string(),
});

export const billPaymentSchema = z.object({
  payeeId: z.number(),
  fromAccountId: z.number(),
  amount: z.string(),
  dueDate: z.string(),
  description: z.string().optional(),
});

export const passwordUpdateSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

export const domesticWireSchema = z.object({
  fromAccountId: z.number(),
  recipientName: z.string().min(1),
  recipientAccount: z.string().min(1),
  recipientBank: z.string().min(1),
  routingNumber: z.string().min(1),
  amount: z.string(),
  purpose: z.string().optional(),
});

export const internationalWireSchema = z.object({
  fromAccountId: z.number(),
  recipientName: z.string().min(1),
  recipientAccount: z.string().min(1),
  recipientBank: z.string().min(1),
  swiftCode: z.string().min(1),
  recipientAddress: z.string().min(1),
  amount: z.string(),
  purpose: z.string().optional(),
});

export const cryptoDepositSchema = z.object({
  cryptocurrency: z.string().min(1),
  amount: z.string(),
});

export const cryptoWithdrawalSchema = z.object({
  walletId: z.number(),
  toAddress: z.string().min(1),
  amount: z.string(),
});

export const adminTransactionUpdateSchema = z.object({
  status: z.string(),
  adminNotes: z.string().optional(),
});

export const thirdPartyPaymentNoticeSchema = z.object({
  wireTransferId: z.number().optional(),
  noticeType: z.string(),
  title: z.string(),
  message: z.string(),
  amount: z.string().optional(),
  paymentInstructions: z.string().optional(),
});

export const zelleDepositSchema = z.object({
  amount: z.string(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
});

export const paypalDepositSchema = z.object({
  amount: z.string(),
  email: z.string().email(),
});

export const paymentProviderSchema = z.object({
  providerName: z.string(),
  providerType: z.string(),
  apiEndpoint: z.string().optional(),
  apiKey: z.string().optional(),
  secretKey: z.string().optional(),
  isActive: z.boolean().default(true),
  supportedCurrencies: z.string().optional(),
  minAmount: z.string().optional(),
  maxAmount: z.string().optional(),
  processingFee: z.string().optional(),
  feeType: z.string().default("fixed"),
  configuration: z.string().optional(),
});