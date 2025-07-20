import { pgTable, serial, text, boolean, timestamp, decimal, varchar, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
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

export const accounts = pgTable("accounts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  accountNumber: varchar("account_number", { length: 20 }).notNull().unique(),
  accountType: varchar("account_type", { length: 20 }).notNull(),
  accountName: varchar("account_name", { length: 100 }).notNull(),
  balance: decimal("balance", { precision: 15, scale: 2 }).default("0.00").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  fromAccountId: integer("from_account_id").references(() => accounts.id),
  toAccountId: integer("to_account_id").references(() => accounts.id),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  type: varchar("type", { length: 50 }).notNull(),
  description: text("description").notNull(),
  status: varchar("status", { length: 20 }).default("completed").notNull(),
  reference: varchar("reference", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const payees = pgTable("payees", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  accountNumber: varchar("account_number", { length: 50 }),
  routingNumber: varchar("routing_number", { length: 20 }),
  bankName: varchar("bank_name", { length: 100 }),
  payeeType: varchar("payee_type", { length: 20 }).default("individual").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const billPayments = pgTable("bill_payments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  payeeId: integer("payee_id").references(() => payees.id).notNull(),
  fromAccountId: integer("from_account_id").references(() => accounts.id).notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  dueDate: timestamp("due_date").notNull(),
  description: text("description"),
  status: varchar("status", { length: 20 }).default("pending").notNull(),
  processedAt: timestamp("processed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const wireTransfers = pgTable("wire_transfers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  fromAccountId: integer("from_account_id").references(() => accounts.id).notNull(),
  recipientName: varchar("recipient_name", { length: 100 }).notNull(),
  recipientAccount: varchar("recipient_account", { length: 50 }).notNull(),
  recipientBank: varchar("recipient_bank", { length: 100 }).notNull(),
  routingNumber: varchar("routing_number", { length: 20 }),
  swiftCode: varchar("swift_code", { length: 20 }),
  recipientAddress: text("recipient_address"),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  fee: decimal("fee", { precision: 10, scale: 2 }).default("0.00"),
  purpose: text("purpose"),
  status: varchar("status", { length: 20 }).default("pending").notNull(),
  confirmationNumber: varchar("confirmation_number", { length: 50 }),
  processedAt: timestamp("processed_at"),
  isInternational: boolean("is_international").default(false),
  feePaymentConfirmed: boolean("fee_payment_confirmed").default(false),
  adminUserId: integer("admin_user_id").references(() => users.id),
  feeTransactionId: varchar("fee_transaction_id", { length: 100 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cryptoWallets = pgTable("crypto_wallets", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  walletAddress: varchar("wallet_address", { length: 100 }).notNull().unique(),
  cryptocurrency: varchar("cryptocurrency", { length: 20 }).notNull(),
  balance: decimal("balance", { precision: 20, scale: 8 }).default("0.00000000").notNull(),
  privateKey: text("private_key").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cryptoTransactions = pgTable("crypto_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  walletId: integer("wallet_id").references(() => cryptoWallets.id),
  type: varchar("type", { length: 20 }).notNull(),
  cryptocurrency: varchar("cryptocurrency", { length: 20 }).notNull(),
  amount: decimal("amount", { precision: 20, scale: 8 }).notNull(),
  toAddress: varchar("to_address", { length: 100 }),
  fromAddress: varchar("from_address", { length: 100 }),
  transactionHash: varchar("transaction_hash", { length: 100 }),
  networkFee: decimal("network_fee", { precision: 20, scale: 8 }).default("0.00000000"),
  status: varchar("status", { length: 20 }).default("pending").notNull(),
  confirmations: integer("confirmations").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const adminLogs = pgTable("admin_logs", {
  id: serial("id").primaryKey(),
  adminUserId: integer("admin_user_id").references(() => users.id).notNull(),
  action: varchar("action", { length: 100 }).notNull(),
  targetUserId: integer("target_user_id").references(() => users.id),
  targetTable: varchar("target_table", { length: 50 }),
  targetRecordId: integer("target_record_id"),
  oldValues: text("old_values"),
  newValues: text("new_values"),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const thirdPartyPaymentNotices = pgTable("third_party_payment_notices", {
  id: serial("id").primaryKey(),
  wireTransferId: integer("wire_transfer_id").references(() => wireTransfers.id),
  noticeType: varchar("notice_type", { length: 50 }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  message: text("message").notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }),
  paymentInstructions: text("payment_instructions"),
  status: varchar("status", { length: 20 }).default("active").notNull(),
  isTemplate: boolean("is_template").default(false),
  adminNotes: text("admin_notes"),
  approvedBy: integer("approved_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const systemSettings = pgTable("system_settings", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: text("value").notNull(),
  description: text("description"),
  category: varchar("category", { length: 50 }).default("general"),
  isEditable: boolean("is_editable").default(true),
  updatedBy: integer("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const paymentProviders = pgTable("payment_providers", {
  id: serial("id").primaryKey(),
  providerName: varchar("provider_name", { length: 100 }).notNull(),
  providerType: varchar("provider_type", { length: 50 }).notNull(),
  apiEndpoint: varchar("api_endpoint", { length: 255 }),
  apiKey: varchar("api_key", { length: 255 }),
  secretKey: varchar("secret_key", { length: 255 }),
  isActive: boolean("is_active").default(true),
  supportedCurrencies: text("supported_currencies"),
  minAmount: decimal("min_amount", { precision: 15, scale: 2 }),
  maxAmount: decimal("max_amount", { precision: 15, scale: 2 }),
  processingFee: decimal("processing_fee", { precision: 10, scale: 2 }),
  feeType: varchar("fee_type", { length: 20 }).default("fixed"),
  configuration: text("configuration"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const paymentTransactions = pgTable("payment_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  providerId: integer("provider_id").references(() => paymentProviders.id).notNull(),
  transactionType: varchar("transaction_type", { length: 50 }).notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 10 }).default("USD"),
  status: varchar("status", { length: 20 }).default("pending").notNull(),
  providerTransactionId: varchar("provider_transaction_id", { length: 255 }),
  payerEmail: varchar("payer_email", { length: 255 }),
  payerPhone: varchar("payer_phone", { length: 20 }),
  description: text("description"),
  adminNotes: text("admin_notes"),
  processedAt: timestamp("processed_at"),
  createdAt: timestamp("created_at").defaultNow(),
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
    relationName: "fromAccount",
  }),
  toAccount: one(accounts, {
    fields: [transactions.toAccountId],
    references: [accounts.id],
    relationName: "toAccount",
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
  admin: one(users, {
    fields: [wireTransfers.adminUserId],
    references: [users.id],
  }),
  paymentNotices: many(thirdPartyPaymentNotices),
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
    fields: [adminLogs.adminUserId],
    references: [users.id],
  }),
  targetUser: one(users, {
    fields: [adminLogs.targetUserId],
    references: [users.id],
  }),
}));

export const thirdPartyPaymentNoticesRelations = relations(thirdPartyPaymentNotices, ({ one }) => ({
  wireTransfer: one(wireTransfers, {
    fields: [thirdPartyPaymentNotices.wireTransferId],
    references: [wireTransfers.id],
  }),
  approver: one(users, {
    fields: [thirdPartyPaymentNotices.approvedBy],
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
  lastLogin: true,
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
  processedAt: true,
});

export const insertWireTransferSchema = createInsertSchema(wireTransfers).omit({
  id: true,
  createdAt: true,
  processedAt: true,
  confirmationNumber: true,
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
  processedAt: true,
});

// Type exports
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Account = typeof accounts.$inferSelect;
export type InsertAccount = z.infer<typeof insertAccountSchema>;
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Payee = typeof payees.$inferSelect;
export type InsertPayee = z.infer<typeof insertPayeeSchema>;
export type BillPayment = typeof billPayments.$inferSelect;
export type InsertBillPayment = z.infer<typeof insertBillPaymentSchema>;
export type WireTransfer = typeof wireTransfers.$inferSelect;
export type InsertWireTransfer = z.infer<typeof insertWireTransferSchema>;
export type CryptoWallet = typeof cryptoWallets.$inferSelect;
export type InsertCryptoWallet = z.infer<typeof insertCryptoWalletSchema>;
export type CryptoTransaction = typeof cryptoTransactions.$inferSelect;
export type InsertCryptoTransaction = z.infer<typeof insertCryptoTransactionSchema>;
export type AdminLog = typeof adminLogs.$inferSelect;
export type InsertAdminLog = z.infer<typeof insertAdminLogSchema>;
export type ThirdPartyPaymentNotice = typeof thirdPartyPaymentNotices.$inferSelect;
export type InsertThirdPartyPaymentNotice = z.infer<typeof insertThirdPartyPaymentNoticeSchema>;
export type SystemSetting = typeof systemSettings.$inferSelect;
export type InsertSystemSetting = z.infer<typeof insertSystemSettingSchema>;
export type PaymentProvider = typeof paymentProviders.$inferSelect;
export type InsertPaymentProvider = z.infer<typeof insertPaymentProviderSchema>;
export type PaymentTransaction = typeof paymentTransactions.$inferSelect;
export type InsertPaymentTransaction = z.infer<typeof insertPaymentTransactionSchema>;

// Profile update schema
export const profileUpdateSchema = insertUserSchema.pick({
  firstName: true,
  lastName: true,
  phone: true,
  address: true,
}).partial();

export type ProfileUpdateData = z.infer<typeof profileUpdateSchema>;

// Auth related schemas
export type LoginData = z.infer<typeof loginSchema>;

// Admin update schemas
export const adminUserUpdateSchema = z.object({
  role: z.string().optional(),
  status: z.string().optional(),
  cardOrderingEnabled: z.boolean().optional(),
  cardManagementEnabled: z.boolean().optional(),
  cardLockUnlockEnabled: z.boolean().optional(),
  cardLimitsEnabled: z.boolean().optional(),
});

export const adminWireTransferUpdateSchema = z.object({
  status: z.string(),
  confirmationNumber: z.string().optional(),
  adminUserId: z.number().optional(),
  feeTransactionId: z.string().optional(),
});

export const systemSettingUpdateSchema = z.object({
  value: z.string(),
  description: z.string().optional(),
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