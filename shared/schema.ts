import { pgTable, text, serial, integer, boolean, timestamp, decimal, varchar, uuid } from "drizzle-orm/pg-core";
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
  accountType: varchar("account_type", { length: 20 }).notNull(), // 'checking', 'savings', 'credit'
  accountName: varchar("account_name", { length: 100 }).notNull(),
  balance: decimal("balance", { precision: 15, scale: 2 }).notNull().default("0.00"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  fromAccountId: integer("from_account_id").references(() => accounts.id),
  toAccountId: integer("to_account_id").references(() => accounts.id),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  type: varchar("type", { length: 20 }).notNull(), // 'transfer', 'deposit', 'withdrawal', 'bill_payment'
  description: text("description").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("completed"), // 'pending', 'completed', 'failed'
  reference: varchar("reference", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const payees = pgTable("payees", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  accountNumber: varchar("account_number", { length: 50 }),
  category: varchar("category", { length: 50 }), // 'utility', 'credit_card', 'loan', etc.
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const billPayments = pgTable("bill_payments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  payeeId: integer("payee_id").references(() => payees.id).notNull(),
  fromAccountId: integer("from_account_id").references(() => accounts.id).notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  scheduledDate: timestamp("scheduled_date").notNull(),
  status: varchar("status", { length: 20 }).notNull().default("scheduled"), // 'scheduled', 'processed', 'failed'
  reference: varchar("reference", { length: 50 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const wireTransfers = pgTable("wire_transfers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  fromAccountId: integer("from_account_id").notNull().references(() => accounts.id),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).notNull().default("USD"),
  
  // Recipient information
  recipientName: varchar("recipient_name", { length: 255 }).notNull(),
  recipientAddress: text("recipient_address").notNull(),
  recipientAccountNumber: varchar("recipient_account_number", { length: 50 }).notNull(),
  
  // Bank information
  recipientBankName: varchar("recipient_bank_name", { length: 255 }).notNull(),
  recipientBankAddress: text("recipient_bank_address").notNull(),
  routingNumber: varchar("routing_number", { length: 20 }),
  swiftCode: varchar("swift_code", { length: 11 }),
  iban: varchar("iban", { length: 34 }),
  
  // Wire transfer details
  wireType: varchar("wire_type", { length: 20 }).notNull(), // 'domestic', 'international'
  purpose: varchar("purpose", { length: 100 }).notNull(),
  reference: varchar("reference", { length: 100 }),
  instructions: text("instructions"),
  
  // Fees and processing
  wireAmount: decimal("wire_amount", { precision: 15, scale: 2 }).notNull(),
  fee: decimal("fee", { precision: 10, scale: 2 }).notNull().default("0.00"),
  feePaymentMethod: varchar("fee_payment_method", { length: 50 }).notNull().default("third_party"), // 'sender_account', 'third_party'
  feePayerId: varchar("fee_payer_id", { length: 100 }), // Third party payment reference
  feeTransactionId: varchar("fee_transaction_id", { length: 100 }), // Third party transaction ID
  exchangeRate: decimal("exchange_rate", { precision: 10, scale: 6 }),
  
  // Status and tracking
  status: varchar("status", { length: 50 }).notNull().default("pending"), // 'pending', 'fee_pending', 'fee_confirmed', 'processing', 'completed', 'failed', 'cancelled'
  feePaymentStatus: varchar("fee_payment_status", { length: 50 }).notNull().default("pending"), // 'pending', 'payment_sent', 'confirmed', 'failed'
  feeConfirmedBy: integer("fee_confirmed_by").references(() => users.id),
  feeConfirmedAt: timestamp("fee_confirmed_at"),
  confirmationNumber: varchar("confirmation_number", { length: 50 }),
  processedAt: timestamp("processed_at"),
  estimatedArrival: timestamp("estimated_arrival"),
  
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
});

export const cryptoWallets = pgTable("crypto_wallets", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  walletAddress: varchar("wallet_address", { length: 100 }).notNull().unique(),
  cryptocurrency: varchar("cryptocurrency", { length: 20 }).notNull(), // 'BTC', 'ETH', 'USDT', etc.
  balance: decimal("balance", { precision: 20, scale: 8 }).notNull().default("0.00000000"),
  privateKey: text("private_key"), // Encrypted in production
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const cryptoTransactions = pgTable("crypto_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  walletId: integer("wallet_id").references(() => cryptoWallets.id),
  bankAccountId: integer("bank_account_id").references(() => accounts.id),
  transactionHash: varchar("transaction_hash", { length: 100 }),
  transactionType: varchar("transaction_type", { length: 20 }).notNull(), // 'deposit', 'withdrawal'
  cryptocurrency: varchar("cryptocurrency", { length: 20 }).notNull(),
  cryptoAmount: decimal("crypto_amount", { precision: 20, scale: 8 }).notNull(),
  usdAmount: decimal("usd_amount", { precision: 15, scale: 2 }).notNull(),
  exchangeRate: decimal("exchange_rate", { precision: 20, scale: 8 }).notNull(),
  fromAddress: varchar("from_address", { length: 100 }),
  toAddress: varchar("to_address", { length: 100 }),
  networkFee: decimal("network_fee", { precision: 20, scale: 8 }).default("0.00000000"),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // 'pending', 'confirmed', 'failed'
  confirmations: integer("confirmations").default(0),
  blockNumber: varchar("block_number", { length: 50 }),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const adminLogs = pgTable("admin_logs", {
  id: serial("id").primaryKey(),
  adminUserId: integer("admin_user_id").references(() => users.id).notNull(),
  targetUserId: integer("target_user_id").references(() => users.id),
  action: varchar("action", { length: 50 }).notNull(), // 'user_created', 'user_updated', 'payment_modified', etc.
  entityType: varchar("entity_type", { length: 30 }).notNull(), // 'user', 'transaction', 'wire_transfer', etc.
  entityId: integer("entity_id"),
  oldValues: text("old_values"), // JSON string of previous values
  newValues: text("new_values"), // JSON string of new values
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const thirdPartyPaymentNotices = pgTable("third_party_payment_notices", {
  id: serial("id").primaryKey(),
  wireTransferId: integer("wire_transfer_id").references(() => wireTransfers.id).notNull(),
  payerName: varchar("payer_name", { length: 100 }).notNull(),
  payerCompany: varchar("payer_company", { length: 100 }),
  payerEmail: varchar("payer_email", { length: 100 }),
  payerPhone: varchar("payer_phone", { length: 20 }),
  payerAddress: text("payer_address"),
  paymentMethod: varchar("payment_method", { length: 50 }).notNull(), // 'credit_card', 'bank_transfer', 'check', etc.
  paymentReference: varchar("payment_reference", { length: 100 }),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 3 }).notNull().default("USD"),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // 'pending', 'approved', 'paid', 'cancelled'
  adminNotes: text("admin_notes"),
  noticeText: text("notice_text").notNull(),
  isTemplate: boolean("is_template").default(false),
  createdBy: integer("created_by").references(() => users.id),
  approvedBy: integer("approved_by").references(() => users.id),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const systemSettings = pgTable("system_settings", {
  id: serial("id").primaryKey(),
  settingKey: varchar("setting_key", { length: 100 }).notNull().unique(),
  settingValue: text("setting_value").notNull(),
  settingType: varchar("setting_type", { length: 20 }).notNull(), // 'string', 'number', 'boolean', 'decimal'
  description: text("description"),
  category: varchar("category", { length: 50 }).notNull(), // 'fees', 'limits', 'general'
  isEditable: boolean("is_editable").default(true),
  updatedBy: integer("updated_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  accounts: many(accounts),
  payees: many(payees),
  billPayments: many(billPayments),
  wireTransfers: many(wireTransfers),
  sessions: many(sessions),
  cryptoWallets: many(cryptoWallets),
  cryptoTransactions: many(cryptoTransactions),
  adminLogs: many(adminLogs, { relationName: "adminUser" }),
  targetedLogs: many(adminLogs, { relationName: "targetUser" }),
}));

export const accountsRelations = relations(accounts, ({ one, many }) => ({
  user: one(users, { fields: [accounts.userId], references: [users.id] }),
  outgoingTransactions: many(transactions, { relationName: "fromAccount" }),
  incomingTransactions: many(transactions, { relationName: "toAccount" }),
  billPayments: many(billPayments),
  wireTransfers: many(wireTransfers),
  cryptoTransactions: many(cryptoTransactions),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  fromAccount: one(accounts, { fields: [transactions.fromAccountId], references: [accounts.id], relationName: "fromAccount" }),
  toAccount: one(accounts, { fields: [transactions.toAccountId], references: [accounts.id], relationName: "toAccount" }),
}));

export const payeesRelations = relations(payees, ({ one, many }) => ({
  user: one(users, { fields: [payees.userId], references: [users.id] }),
  billPayments: many(billPayments),
}));

export const billPaymentsRelations = relations(billPayments, ({ one }) => ({
  user: one(users, { fields: [billPayments.userId], references: [users.id] }),
  payee: one(payees, { fields: [billPayments.payeeId], references: [payees.id] }),
  fromAccount: one(accounts, { fields: [billPayments.fromAccountId], references: [accounts.id] }),
}));

export const wireTransfersRelations = relations(wireTransfers, ({ one }) => ({
  user: one(users, { fields: [wireTransfers.userId], references: [users.id] }),
  fromAccount: one(accounts, { fields: [wireTransfers.fromAccountId], references: [accounts.id] }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, { fields: [sessions.userId], references: [users.id] }),
}));

export const cryptoWalletsRelations = relations(cryptoWallets, ({ one, many }) => ({
  user: one(users, { fields: [cryptoWallets.userId], references: [users.id] }),
  transactions: many(cryptoTransactions),
}));

export const cryptoTransactionsRelations = relations(cryptoTransactions, ({ one }) => ({
  user: one(users, { fields: [cryptoTransactions.userId], references: [users.id] }),
  wallet: one(cryptoWallets, { fields: [cryptoTransactions.walletId], references: [cryptoWallets.id] }),
  bankAccount: one(accounts, { fields: [cryptoTransactions.bankAccountId], references: [accounts.id] }),
}));

export const adminLogsRelations = relations(adminLogs, ({ one }) => ({
  adminUser: one(users, { fields: [adminLogs.adminUserId], references: [users.id], relationName: "adminUser" }),
  targetUser: one(users, { fields: [adminLogs.targetUserId], references: [users.id], relationName: "targetUser" }),
}));

export const thirdPartyPaymentNoticesRelations = relations(thirdPartyPaymentNotices, ({ one }) => ({
  wireTransfer: one(wireTransfers, { fields: [thirdPartyPaymentNotices.wireTransferId], references: [wireTransfers.id] }),
  createdByUser: one(users, { fields: [thirdPartyPaymentNotices.createdBy], references: [users.id], relationName: "createdBy" }),
  approvedByUser: one(users, { fields: [thirdPartyPaymentNotices.approvedBy], references: [users.id], relationName: "approvedBy" }),
}));

export const systemSettingsRelations = relations(systemSettings, ({ one }) => ({
  updatedByUser: one(users, { fields: [systemSettings.updatedBy], references: [users.id] }),
}));

// Insert Schemas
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
});

export const insertWireTransferSchema = createInsertSchema(wireTransfers).omit({
  id: true,
  confirmationNumber: true,
  processedAt: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSessionSchema = createInsertSchema(sessions);

export const insertCryptoWalletSchema = createInsertSchema(cryptoWallets).omit({
  id: true,
  createdAt: true,
});

export const insertCryptoTransactionSchema = createInsertSchema(cryptoTransactions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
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

// Login Schema
export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

// Transfer Schema
export const transferSchema = z.object({
  fromAccountId: z.number(),
  toAccountId: z.number(),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format"),
  description: z.string().optional(),
});

// Bill Payment Schema
export const billPaymentSchema = z.object({
  payeeId: z.number(),
  fromAccountId: z.number(),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format"),
  scheduledDate: z.string(),
});

// Profile Update Schema
export const profileUpdateSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  address: z.string().optional(),
});

// Password Update Schema
export const passwordUpdateSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

// Wire Transfer Schemas
export const domesticWireSchema = z.object({
  fromAccountId: z.number(),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format"),
  recipientName: z.string().min(1, "Recipient name is required"),
  recipientAddress: z.string().min(1, "Recipient address is required"),
  recipientAccountNumber: z.string().min(1, "Account number is required"),
  recipientBankName: z.string().min(1, "Bank name is required"),
  recipientBankAddress: z.string().min(1, "Bank address is required"),
  routingNumber: z.string().min(9, "Valid routing number required").max(9),
  purpose: z.string().min(1, "Purpose is required"),
  reference: z.string().optional(),
  instructions: z.string().optional(),
  feePaymentMethod: z.enum(["sender_account", "third_party"]).default("third_party"),
  feePayerId: z.string().optional(),
});

export const internationalWireSchema = z.object({
  fromAccountId: z.number(),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format"),
  currency: z.string().length(3, "Valid currency code required"),
  recipientName: z.string().min(1, "Recipient name is required"),
  recipientAddress: z.string().min(1, "Recipient address is required"),
  recipientAccountNumber: z.string().min(1, "Account number is required"),
  recipientBankName: z.string().min(1, "Bank name is required"),
  recipientBankAddress: z.string().min(1, "Bank address is required"),
  swiftCode: z.string().min(8, "Valid SWIFT code required").max(11),
  iban: z.string().optional(),
  purpose: z.string().min(1, "Purpose is required"),
  reference: z.string().optional(),
  instructions: z.string().optional(),
  feePaymentMethod: z.enum(["sender_account", "third_party"]).default("third_party"),
  feePayerId: z.string().optional(),
});

// Crypto Deposit/Withdrawal Schemas
export const cryptoDepositSchema = z.object({
  bankAccountId: z.number(),
  cryptocurrency: z.enum(["BTC", "ETH", "USDT", "USDC", "LTC"]),
  usdAmount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format"),
  walletAddress: z.string().min(1, "Wallet address is required"),
});

export const cryptoWithdrawalSchema = z.object({
  bankAccountId: z.number(),
  cryptocurrency: z.enum(["BTC", "ETH", "USDT", "USDC", "LTC"]),
  cryptoAmount: z.string().regex(/^\d+(\.\d{1,8})?$/, "Invalid crypto amount format"),
  toAddress: z.string().min(1, "Destination address is required"),
  notes: z.string().optional(),
});

// Payment Providers Schema
export const paymentProviders = pgTable("payment_providers", {
  id: serial("id").primaryKey(),
  providerType: varchar("provider_type", { length: 20 }).notNull(), // 'zelle', 'paypal'
  providerName: varchar("provider_name", { length: 100 }).notNull(),
  depositEmail: varchar("deposit_email", { length: 100 }),
  depositPhone: varchar("deposit_phone", { length: 20 }),
  paypalClientId: text("paypal_client_id"),
  paypalClientSecret: text("paypal_client_secret"),
  isActive: boolean("is_active").default(true),
  minDeposit: decimal("min_deposit", { precision: 15, scale: 2 }).default("10.00"),
  maxDeposit: decimal("max_deposit", { precision: 15, scale: 2 }).default("10000.00"),
  processingFee: decimal("processing_fee", { precision: 5, scale: 2 }).default("0.00"),
  instructions: text("instructions"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const paymentTransactions = pgTable("payment_transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  accountId: integer("account_id").references(() => accounts.id).notNull(),
  providerId: integer("provider_id").references(() => paymentProviders.id).notNull(),
  providerType: varchar("provider_type", { length: 20 }).notNull(),
  transactionType: varchar("transaction_type", { length: 20 }).notNull(), // 'deposit', 'withdrawal'
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  processingFee: decimal("processing_fee", { precision: 15, scale: 2 }).default("0.00"),
  providerTransactionId: varchar("provider_transaction_id", { length: 100 }),
  senderEmail: varchar("sender_email", { length: 100 }),
  senderPhone: varchar("sender_phone", { length: 20 }),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // 'pending', 'processing', 'completed', 'failed', 'cancelled'
  adminNotes: text("admin_notes"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Admin Management Schemas
export const adminUserUpdateSchema = z.object({
  userId: z.number(),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  address: z.string().optional(),
  status: z.enum(["active", "suspended", "inactive"]),
  role: z.enum(["user", "admin", "super_admin"]),
});

// Zelle and PayPal Schemas
export const zelleDepositSchema = z.object({
  accountId: z.number(),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format"),
  senderEmail: z.string().email("Valid email required").optional(),
  senderPhone: z.string().optional(),
});

export const paypalDepositSchema = z.object({
  accountId: z.number(),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format"),
  senderEmail: z.string().email("Valid email required"),
});

export const paymentProviderSchema = z.object({
  providerType: z.enum(["zelle", "paypal"]),
  providerName: z.string().min(1, "Provider name is required"),
  depositEmail: z.string().email("Valid email required").optional(),
  depositPhone: z.string().optional(),
  paypalClientId: z.string().optional(),
  paypalClientSecret: z.string().optional(),
  isActive: z.boolean().default(true),
  minDeposit: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format"),
  maxDeposit: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format"),
  processingFee: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid fee format"),
  instructions: z.string().optional(),
});

export const adminTransactionUpdateSchema = z.object({
  transactionId: z.number(),
  status: z.enum(["pending", "completed", "failed"]),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format").optional(),
  description: z.string().optional(),
  notes: z.string().optional(),
});

export const adminWireTransferUpdateSchema = z.object({
  wireTransferId: z.number(),
  status: z.enum(["pending", "processing", "completed", "failed", "cancelled"]),
  confirmationNumber: z.string().optional(),
  notes: z.string().optional(),
});

// Third-party payment notice schemas
export const thirdPartyPaymentNoticeSchema = z.object({
  wireTransferId: z.number(),
  payerName: z.string().min(1, "Payer name is required"),
  payerCompany: z.string().optional(),
  payerEmail: z.string().email("Invalid email address").optional(),
  payerPhone: z.string().optional(),
  payerAddress: z.string().optional(),
  paymentMethod: z.enum(["credit_card", "bank_transfer", "check", "wire", "other"]),
  paymentReference: z.string().optional(),
  amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Invalid amount format"),
  currency: z.string().length(3, "Valid currency code required").default("USD"),
  noticeText: z.string().min(1, "Notice text is required"),
  adminNotes: z.string().optional(),
});

export const adminNoticeUpdateSchema = z.object({
  noticeId: z.number(),
  status: z.enum(["pending", "approved", "paid", "cancelled"]),
  adminNotes: z.string().optional(),
  noticeText: z.string().optional(),
});

export const noticeTemplateSchema = z.object({
  templateName: z.string().min(1, "Template name is required"),
  noticeText: z.string().min(1, "Notice text is required"),
  paymentMethod: z.enum(["credit_card", "bank_transfer", "check", "wire", "other"]),
});

// System settings schema
export const systemSettingUpdateSchema = z.object({
  settingKey: z.string(),
  settingValue: z.string(),
  description: z.string().optional(),
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertAccount = z.infer<typeof insertAccountSchema>;
export type Account = typeof accounts.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactions.$inferSelect;
export type InsertPayee = z.infer<typeof insertPayeeSchema>;
export type Payee = typeof payees.$inferSelect;
export type InsertBillPayment = z.infer<typeof insertBillPaymentSchema>;
export type BillPayment = typeof billPayments.$inferSelect;
export type InsertWireTransfer = z.infer<typeof insertWireTransferSchema>;
export type WireTransfer = typeof wireTransfers.$inferSelect;
export type Session = typeof sessions.$inferSelect;
export type LoginData = z.infer<typeof loginSchema>;
export type TransferData = z.infer<typeof transferSchema>;
export type BillPaymentData = z.infer<typeof billPaymentSchema>;
export type ProfileUpdateData = z.infer<typeof profileUpdateSchema>;
export type PasswordUpdateData = z.infer<typeof passwordUpdateSchema>;
export type DomesticWireData = z.infer<typeof domesticWireSchema>;
export type InternationalWireData = z.infer<typeof internationalWireSchema>;

// Crypto Types
export type InsertCryptoWallet = z.infer<typeof insertCryptoWalletSchema>;
export type CryptoWallet = typeof cryptoWallets.$inferSelect;
export type InsertCryptoTransaction = z.infer<typeof insertCryptoTransactionSchema>;
export type CryptoTransaction = typeof cryptoTransactions.$inferSelect;
export type CryptoDepositData = z.infer<typeof cryptoDepositSchema>;
export type CryptoWithdrawalData = z.infer<typeof cryptoWithdrawalSchema>;

// Payment Provider Types
export type PaymentProvider = typeof paymentProviders.$inferSelect;
export type InsertPaymentProvider = typeof paymentProviders.$inferInsert;
export type PaymentTransaction = typeof paymentTransactions.$inferSelect;
export type InsertPaymentTransaction = typeof paymentTransactions.$inferInsert;
export type ZelleDepositData = z.infer<typeof zelleDepositSchema>;
export type PaypalDepositData = z.infer<typeof paypalDepositSchema>;
export type PaymentProviderData = z.infer<typeof paymentProviderSchema>;

// Admin Types
export type InsertAdminLog = z.infer<typeof insertAdminLogSchema>;
export type AdminLog = typeof adminLogs.$inferSelect;
export type AdminUserUpdateData = z.infer<typeof adminUserUpdateSchema>;
export type AdminTransactionUpdateData = z.infer<typeof adminTransactionUpdateSchema>;
export type AdminWireTransferUpdateData = z.infer<typeof adminWireTransferUpdateSchema>;

// Third-party payment notice types
export type InsertThirdPartyPaymentNotice = z.infer<typeof insertThirdPartyPaymentNoticeSchema>;
export type ThirdPartyPaymentNotice = typeof thirdPartyPaymentNotices.$inferSelect;
export type ThirdPartyPaymentNoticeData = z.infer<typeof thirdPartyPaymentNoticeSchema>;
export type AdminNoticeUpdateData = z.infer<typeof adminNoticeUpdateSchema>;
export type NoticeTemplateData = z.infer<typeof noticeTemplateSchema>;

// System settings types
export type InsertSystemSetting = z.infer<typeof insertSystemSettingSchema>;
export type SystemSetting = typeof systemSettings.$inferSelect;
export type SystemSettingUpdateData = z.infer<typeof systemSettingUpdateSchema>;
