import { pgTable, serial, text, boolean, timestamp, decimal, varchar, integer, date } from "drizzle-orm/pg-core";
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
  dateOfBirth: date("date_of_birth"),
  socialSecurityNumber: varchar("ssn", { length: 11 }), // Encrypted storage recommended
  occupation: varchar("occupation", { length: 100 }),
  employerName: varchar("employer_name", { length: 100 }),
  annualIncome: decimal("annual_income", { precision: 15, scale: 2 }),
  kycStatus: varchar("kyc_status", { length: 20 }).default("pending"), // pending, verified, rejected, requires_review
  kycSubmittedAt: timestamp("kyc_submitted_at"),
  kycVerifiedAt: timestamp("kyc_verified_at"),
  kycNotes: text("kyc_notes"),
  identityDocumentType: varchar("identity_document_type", { length: 50 }),
  identityDocumentNumber: varchar("identity_document_number", { length: 100 }),
  identityDocumentExpiry: date("identity_document_expiry"),
  proofOfAddressType: varchar("proof_of_address_type", { length: 50 }),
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
  // Deposit receipt uploaded by the user (stored file name under uploads/receipts)
  receiptFileName: varchar("receipt_file_name", { length: 255 }),
  receiptMimeType: varchar("receipt_mime_type", { length: 100 }),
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

// Advanced Security Features
export const twoFactorAuth = pgTable("two_factor_auth", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull().unique(),
  secret: varchar("secret", { length: 32 }).notNull(),
  backupCodes: text("backup_codes").array(),
  isEnabled: boolean("is_enabled").default(false),
  lastUsed: timestamp("last_used"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const smsVerifications = pgTable("sms_verifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  phoneNumber: varchar("phone_number", { length: 20 }).notNull(),
  code: varchar("code", { length: 6 }).notNull(),
  purpose: varchar("purpose", { length: 50 }).notNull(), // login, transfer, password_reset
  isUsed: boolean("is_used").default(false),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// WebAuthn passkeys (biometric / platform authenticator credentials)
export const passkeys = pgTable("passkeys", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  credentialId: varchar("credential_id", { length: 512 }).notNull().unique(),
  publicKey: text("public_key").notNull(), // base64-encoded COSE public key
  counter: integer("counter").default(0),
  transports: text("transports"), // JSON array string
  createdAt: timestamp("created_at").defaultNow(),
});

export const securityLogs = pgTable("security_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id),
  action: varchar("action", { length: 100 }).notNull(),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  success: boolean("success").notNull(),
  details: text("details"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Loan Management
export const loans = pgTable("loans", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  loanType: varchar("loan_type", { length: 50 }).notNull(), // personal, auto, home, business
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  interestRate: decimal("interest_rate", { precision: 5, scale: 2 }).notNull(),
  termMonths: integer("term_months").notNull(),
  monthlyPayment: decimal("monthly_payment", { precision: 15, scale: 2 }).notNull(),
  remainingBalance: decimal("remaining_balance", { precision: 15, scale: 2 }).notNull(),
  nextPaymentDate: timestamp("next_payment_date"),
  status: varchar("status", { length: 20 }).default("active").notNull(),
  applicationDate: timestamp("application_date").defaultNow(),
  approvalDate: timestamp("approval_date"),
  disbursementDate: timestamp("disbursement_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const loanPayments = pgTable("loan_payments", {
  id: serial("id").primaryKey(),
  loanId: integer("loan_id").references(() => loans.id).notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  principalAmount: decimal("principal_amount", { precision: 15, scale: 2 }).notNull(),
  interestAmount: decimal("interest_amount", { precision: 15, scale: 2 }).notNull(),
  paymentDate: timestamp("payment_date").defaultNow(),
  paymentMethod: varchar("payment_method", { length: 50 }).notNull(),
  transactionId: varchar("transaction_id", { length: 100 }),
  status: varchar("status", { length: 20 }).default("completed").notNull(),
});

// Credit Card Management
export const creditCards = pgTable("credit_cards", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  cardNumber: varchar("card_number", { length: 19 }).notNull().unique(),
  cardType: varchar("card_type", { length: 20 }).notNull(), // visa, mastercard, amex
  creditLimit: decimal("credit_limit", { precision: 15, scale: 2 }).notNull(),
  availableCredit: decimal("available_credit", { precision: 15, scale: 2 }).notNull(),
  currentBalance: decimal("current_balance", { precision: 15, scale: 2 }).default("0.00"),
  minimumPayment: decimal("minimum_payment", { precision: 15, scale: 2 }).default("0.00"),
  interestRate: decimal("interest_rate", { precision: 5, scale: 2 }).notNull(),
  status: varchar("status", { length: 20 }).default("active").notNull(),
  expiryDate: timestamp("expiry_date").notNull(),
  isLocked: boolean("is_locked").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const creditCardTransactions = pgTable("credit_card_transactions", {
  id: serial("id").primaryKey(),
  cardId: integer("card_id").references(() => creditCards.id).notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  merchant: varchar("merchant", { length: 100 }).notNull(),
  category: varchar("category", { length: 50 }),
  description: text("description"),
  transactionDate: timestamp("transaction_date").defaultNow(),
  status: varchar("status", { length: 20 }).default("completed").notNull(),
});

// Investment Portfolio
export const investments = pgTable("investments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  symbol: varchar("symbol", { length: 10 }).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  type: varchar("type", { length: 20 }).notNull(), // stock, bond, etf, mutual_fund
  quantity: decimal("quantity", { precision: 20, scale: 8 }).notNull(),
  averageCost: decimal("average_cost", { precision: 15, scale: 2 }).notNull(),
  currentPrice: decimal("current_price", { precision: 15, scale: 2 }),
  marketValue: decimal("market_value", { precision: 15, scale: 2 }),
  gainLoss: decimal("gain_loss", { precision: 15, scale: 2 }),
  gainLossPercent: decimal("gain_loss_percent", { precision: 5, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const portfolioHistory = pgTable("portfolio_history", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  totalValue: decimal("total_value", { precision: 15, scale: 2 }).notNull(),
  totalGainLoss: decimal("total_gain_loss", { precision: 15, scale: 2 }),
  recordDate: timestamp("record_date").defaultNow(),
});

// Financial Health & Goals
export const financialHealthScore = pgTable("financial_health_score", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull().unique(),
  overallScore: integer("overall_score").notNull(), // 0-100
  creditScore: integer("credit_score"),
  savingsScore: integer("savings_score").notNull(),
  spendingScore: integer("spending_score").notNull(),
  investmentScore: integer("investment_score").notNull(),
  debtScore: integer("debt_score").notNull(),
  lastCalculated: timestamp("last_calculated").defaultNow(),
  improvements: text("improvements").array(),
  achievements: text("achievements").array(),
});

export const financialGoals = pgTable("financial_goals", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  title: varchar("title", { length: 100 }).notNull(),
  description: text("description"),
  targetAmount: decimal("target_amount", { precision: 15, scale: 2 }).notNull(),
  currentAmount: decimal("current_amount", { precision: 15, scale: 2 }).default("0.00"),
  targetDate: timestamp("target_date").notNull(),
  category: varchar("category", { length: 50 }).notNull(), // emergency, vacation, home, retirement
  priority: varchar("priority", { length: 20 }).default("medium").notNull(),
  status: varchar("status", { length: 20 }).default("active").notNull(),
  autoSaveEnabled: boolean("auto_save_enabled").default(false),
  autoSaveAmount: decimal("auto_save_amount", { precision: 15, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const goalContributions = pgTable("goal_contributions", {
  id: serial("id").primaryKey(),
  goalId: integer("goal_id").references(() => financialGoals.id).notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  source: varchar("source", { length: 50 }).notNull(), // manual, auto_save, transfer
  contributionDate: timestamp("contribution_date").defaultNow(),
});

// Gamified Onboarding
export const userProgress = pgTable("user_progress", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull().unique(),
  onboardingCompleted: boolean("onboarding_completed").default(false),
  currentLevel: integer("current_level").default(1),
  totalPoints: integer("total_points").default(0),
  completedTutorials: text("completed_tutorials").array(),
  badges: text("badges").array(),
  streakDays: integer("streak_days").default(0),
  lastActivity: timestamp("last_activity").defaultNow(),
});

export const tutorials = pgTable("tutorials", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 100 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 50 }).notNull(),
  difficulty: varchar("difficulty", { length: 20 }).default("beginner"),
  points: integer("points").default(10),
  content: text("content").notNull(),
  videoUrl: varchar("video_url", { length: 255 }),
  estimatedMinutes: integer("estimated_minutes").default(5),
  isActive: boolean("is_active").default(true),
  order: integer("order").default(0),
});

// AI-Powered Insights
export const spendingInsights = pgTable("spending_insights", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  period: varchar("period", { length: 20 }).notNull(), // weekly, monthly, yearly
  trend: varchar("trend", { length: 20 }).notNull(), // increasing, decreasing, stable
  recommendation: text("recommendation"),
  priority: varchar("priority", { length: 20 }).default("medium"),
  isViewed: boolean("is_viewed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const aiRecommendations = pgTable("ai_recommendations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  type: varchar("type", { length: 50 }).notNull(), // saving, investment, spending, credit
  title: varchar("title", { length: 100 }).notNull(),
  description: text("description").notNull(),
  potentialSavings: decimal("potential_savings", { precision: 15, scale: 2 }),
  confidence: decimal("confidence", { precision: 3, scale: 2 }).notNull(), // 0.00-1.00
  priority: varchar("priority", { length: 20 }).default("medium"),
  status: varchar("status", { length: 20 }).default("active"),
  isActioned: boolean("is_actioned").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  expiresAt: timestamp("expires_at"),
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

// Admin approval system for deposits and withdrawals
export const adminApprovals = pgTable("admin_approvals", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  transactionType: varchar("transaction_type", { length: 50 }).notNull(), // 'crypto_deposit', 'crypto_withdrawal', 'wire_transfer', 'zelle_deposit', 'paypal_deposit'
  transactionId: integer("transaction_id").notNull(), // Reference to the specific transaction
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 10 }).default("USD"),
  requestDetails: text("request_details"), // JSON string with transaction details
  status: varchar("status", { length: 20 }).default("pending").notNull(), // 'pending', 'approved', 'rejected'
  adminUserId: integer("admin_user_id").references(() => users.id),
  adminNotes: text("admin_notes"),
  rejectionReason: text("rejection_reason"),
  approvedAt: timestamp("approved_at"),
  rejectedAt: timestamp("rejected_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const depositWithdrawalLogs = pgTable("deposit_withdrawal_logs", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id).notNull(),
  approvalId: integer("approval_id").references(() => adminApprovals.id),
  transactionType: varchar("transaction_type", { length: 50 }).notNull(),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 10 }).default("USD"),
  beforeBalance: decimal("before_balance", { precision: 15, scale: 2 }),
  afterBalance: decimal("after_balance", { precision: 15, scale: 2 }),
  ipAddress: varchar("ip_address", { length: 45 }),
  userAgent: text("user_agent"),
  status: varchar("status", { length: 20 }).notNull(),
  processingNotes: text("processing_notes"),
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
  email: true,
  phone: true,
  address: true,
}).partial();

export type ProfileUpdateData = z.infer<typeof profileUpdateSchema>;

// KYC submission schema
export const kycSubmissionSchema = z.object({
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  socialSecurityNumber: z.string().min(9, "Valid SSN is required").max(11),
  occupation: z.string().min(1, "Occupation is required"),
  employerName: z.string().min(1, "Employer name is required"),
  annualIncome: z.string().min(1, "Annual income is required"),
  identityDocumentType: z.string().min(1, "Identity document type is required"),
  identityDocumentNumber: z.string().min(1, "Document number is required"),
  identityDocumentExpiry: z.string().min(1, "Document expiry date is required"),
  proofOfAddressType: z.string().min(1, "Proof of address type is required"),
  uploadedDocuments: z.array(z.string()).optional().default([]),
});

export type KYCSubmission = z.infer<typeof kycSubmissionSchema>;

// Auth related schemas
export type LoginData = z.infer<typeof loginSchema>;

// Advanced Features Types
export type TwoFactorAuth = typeof twoFactorAuth.$inferSelect;
export type InsertTwoFactorAuth = typeof twoFactorAuth.$inferInsert;
export type SmsVerification = typeof smsVerifications.$inferSelect;
export type InsertSmsVerification = typeof smsVerifications.$inferInsert;
export type SecurityLog = typeof securityLogs.$inferSelect;
export type InsertSecurityLog = typeof securityLogs.$inferInsert;
export type Passkey = typeof passkeys.$inferSelect;
export type InsertPasskey = typeof passkeys.$inferInsert;

export type Loan = typeof loans.$inferSelect;
export type InsertLoan = typeof loans.$inferInsert;
export type LoanPayment = typeof loanPayments.$inferSelect;
export type InsertLoanPayment = typeof loanPayments.$inferInsert;

export type CreditCard = typeof creditCards.$inferSelect;
export type InsertCreditCard = typeof creditCards.$inferInsert;
export type CreditCardTransaction = typeof creditCardTransactions.$inferSelect;
export type InsertCreditCardTransaction = typeof creditCardTransactions.$inferInsert;

export type Investment = typeof investments.$inferSelect;
export type InsertInvestment = typeof investments.$inferInsert;
export type PortfolioHistory = typeof portfolioHistory.$inferSelect;
export type InsertPortfolioHistory = typeof portfolioHistory.$inferInsert;

export type FinancialHealthScore = typeof financialHealthScore.$inferSelect;
export type InsertFinancialHealthScore = typeof financialHealthScore.$inferInsert;
export type FinancialGoal = typeof financialGoals.$inferSelect;
export type InsertFinancialGoal = typeof financialGoals.$inferInsert;
export type GoalContribution = typeof goalContributions.$inferSelect;
export type InsertGoalContribution = typeof goalContributions.$inferInsert;

export type UserProgress = typeof userProgress.$inferSelect;
export type InsertUserProgress = typeof userProgress.$inferInsert;
export type Tutorial = typeof tutorials.$inferSelect;
export type InsertTutorial = typeof tutorials.$inferInsert;

export type SpendingInsight = typeof spendingInsights.$inferSelect;
export type InsertSpendingInsight = typeof spendingInsights.$inferInsert;
export type AiRecommendation = typeof aiRecommendations.$inferSelect;
export type InsertAiRecommendation = typeof aiRecommendations.$inferInsert;

// Admin approval types
export type AdminApproval = typeof adminApprovals.$inferSelect;
export type InsertAdminApproval = typeof adminApprovals.$inferInsert;
export type DepositWithdrawalLog = typeof depositWithdrawalLogs.$inferSelect;
export type InsertDepositWithdrawalLog = typeof depositWithdrawalLogs.$inferInsert;

// Admin update schemas
export const adminUserUpdateSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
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
  notes: z.string().optional(),
});

export const systemSettingUpdateSchema = z.object({
  value: z.string(),
  description: z.string().optional(),
  updatedBy: z.number().optional(),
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
  amount: z.string().min(1, "Amount is required").refine(
    (v) => !isNaN(parseFloat(v)) && parseFloat(v) > 0,
    "Enter a valid amount greater than 0"
  ),
  description: z.string().optional().default(""),
}).refine((d) => d.fromAccountId !== d.toAccountId, {
  message: "Source and destination accounts must be different",
  path: ["toAccountId"],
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
  recipientAddress: z.string().optional(),
  recipientBankAddress: z.string().optional(),
  feePayerId: z.string().optional(),
  routingNumber: z.string().min(1),
  amount: z.string(),
  purpose: z.string().optional(),
  feePaymentMethod: z.string().optional(),
  reference: z.string().optional(),
  instructions: z.string().optional(),
});

export const internationalWireSchema = z.object({
  fromAccountId: z.number(),
  recipientName: z.string().min(1),
  recipientAccount: z.string().min(1),
  recipientBank: z.string().min(1),
  recipientBankAddress: z.string().optional(),
  swiftCode: z.string().min(1),
  recipientAddress: z.string().min(1),
  amount: z.string(),
  purpose: z.string().optional(),
  currency: z.string().optional(),
  iban: z.string().optional(),
  feePaymentMethod: z.string().optional(),
  feePayerId: z.string().optional(),
  reference: z.string().optional(),
  instructions: z.string().optional(),
});

export const cryptoDepositSchema = z.object({
  cryptocurrency: z.string().min(1),
  usdAmount: z.string().min(1, "USD amount is required").refine(
    (v) => !isNaN(parseFloat(v)) && parseFloat(v) > 0,
    "Enter a valid amount greater than 0"
  ),
  // Optional: external-wallet deposits don't require a bank account
  bankAccountId: z.number().optional(),
  // The user's external wallet address that the crypto is sent from
  walletAddress: z.string().trim().min(1, "Your external wallet address is required"),
});

export const cryptoWithdrawalSchema = z.object({
  cryptocurrency: z.string().min(1),
  cryptoAmount: z.string().min(1, "Crypto amount is required").refine(
    (v) => !isNaN(parseFloat(v)) && parseFloat(v) > 0,
    "Enter a valid amount greater than 0"
  ),
  // Optional: withdrawals go to an external wallet, no bank account needed
  bankAccountId: z.number().optional(),
  toAddress: z.string().min(1),
  notes: z.string().optional(),
});

export const adminTransactionUpdateSchema = z.object({
  status: z.string(),
  adminNotes: z.string().optional(),
});

export const thirdPartyPaymentNoticeSchema = z.object({
  wireTransferId: z.number().optional(),
  noticeType: z.string().optional(),
  title: z.string().optional(),
  message: z.string().optional(),
  amount: z.string().optional(),
  paymentInstructions: z.string().optional(),
  // Fields collected by the payment-notice modal
  payerName: z.string().optional(),
  payerCompany: z.string().optional(),
  payerEmail: z.string().optional(),
  payerPhone: z.string().optional(),
  payerAddress: z.string().optional(),
  paymentMethod: z.string().optional(),
  currency: z.string().optional(),
  paymentReference: z.string().optional(),
  noticeText: z.string().optional(),
  adminNotes: z.string().optional(),
});

export const zelleDepositSchema = z.object({
  amount: z.string(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  accountId: z.number().optional(),
  senderEmail: z.string().optional(),
  senderPhone: z.string().optional(),
});

export const paypalDepositSchema = z.object({
  amount: z.string(),
  email: z.string().email(),
  accountId: z.number().optional(),
  senderEmail: z.string().optional(),
});

export const paymentProviderSchema = z.object({
  providerName: z.string(),
  providerType: z.string(),
  apiEndpoint: z.string().optional(),
  apiKey: z.string().optional(),
  secretKey: z.string().optional(),
  isActive: z.boolean().default(true),
  supportedCurrencies: z.string().optional(),
});

export const adminApprovalSchema = z.object({
  status: z.enum(["approved", "rejected"]),
  adminNotes: z.string().optional(),
  rejectionReason: z.string().optional(),
});

// Inferred form-data types used by client pages/components
export type BillPaymentData = z.infer<typeof billPaymentSchema>;
export type DomesticWireData = z.infer<typeof domesticWireSchema>;
export type InternationalWireData = z.infer<typeof internationalWireSchema>;
export type ThirdPartyPaymentNoticeData = z.infer<typeof thirdPartyPaymentNoticeSchema>;
export type PaypalDepositData = z.infer<typeof paypalDepositSchema>;
export type PasswordUpdateData = z.infer<typeof passwordUpdateSchema>;
export type TransferData = z.infer<typeof transferSchema>;
export type ZelleDepositData = z.infer<typeof zelleDepositSchema>;
export type CryptoDepositData = z.infer<typeof cryptoDepositSchema>;
export type CryptoWithdrawalData = z.infer<typeof cryptoWithdrawalSchema>;

// Supported deposit/withdrawal coins and the network(s) each can
// legitimately be sent on. Users must send via the matching network.
export const SUPPORTED_CRYPTO_COINS = ["BTC", "ETH", "USDT", "USDC", "LTC"] as const;
export const CRYPTO_NETWORKS: Record<string, string[]> = {
  BTC: ["Bitcoin"],
  ETH: ["Ethereum (ERC20)"],
  USDT: ["Ethereum (ERC20)", "Tron (TRC20)"],
  USDC: ["Ethereum (ERC20)"],
  LTC: ["Litecoin"],
};

// Derive the network for an address (address format wins, then coin).
export function getCryptoNetwork(cryptocurrency: string, address?: string | null): string {
  const coin = (cryptocurrency || "").toUpperCase();
  const a = (address || "").trim();
  if (a.startsWith("0x")) return "Ethereum (ERC20)";
  if (coin === "USDT" && /^T[a-zA-Z0-9]{33}$/.test(a)) return "Tron (TRC20)";
  if (coin === "BTC") return "Bitcoin";
  if (coin === "LTC") return "Litecoin";
  return CRYPTO_NETWORKS[coin]?.[0] ?? coin;
}