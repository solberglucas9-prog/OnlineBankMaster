import type { Express } from "express";
import { createServer, type Server } from "http";
import { randomBytes } from "crypto";
import multer from "multer";
import fs from "fs";
import path from "path";
import { storage } from "./storage";
import { pool } from "./db";
import bcrypt from "bcrypt";
import { aiAssistant } from "./ai-assistant";
import { loginSchema, transferSchema, billPaymentSchema, profileUpdateSchema, passwordUpdateSchema, domesticWireSchema, internationalWireSchema, cryptoDepositSchema, cryptoWithdrawalSchema, adminUserUpdateSchema, adminWireTransferUpdateSchema, thirdPartyPaymentNoticeSchema, adminNoticeUpdateSchema, insertUserSchema, insertPayeeSchema, zelleDepositSchema, paypalDepositSchema, kycSubmissionSchema, getCryptoNetwork, CRYPTO_NETWORKS, SUPPORTED_CRYPTO_COINS } from "@shared/schema";
import { nanoid } from "nanoid";
import speakeasy from "speakeasy";
import QRCode from "qrcode";
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from "@simplewebauthn/server";
import { getThirdPartyPaymentProvider } from "./third-party-payment";
import { cryptoService } from "./crypto-service";

declare module "express-session" {
  interface SessionData {
    userId?: number;
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session?.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }
    next();
  };

  // Health check (no auth) — used by monitors / smoke tests
  app.get("/api/health", async (_req, res) => {
    try {
      await pool.query("SELECT 1");
      res.json({ status: "ok", database: "ok", uptime: Math.round(process.uptime()), timestamp: new Date().toISOString() });
    } catch {
      res.status(503).json({ status: "degraded", database: "error", timestamp: new Date().toISOString() });
    }
  });

  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);

      if (userData.password.length < 8) {
        return res.status(400).json({ message: "Password must be at least 8 characters" });
      }
      
      // Check if user exists
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const existingEmail = await storage.getUserByEmail(userData.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      // Create user
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      // Create default accounts with $0.00 balance - KYC required for funding
      await storage.createAccount({
        userId: user.id,
        accountNumber: `CHK${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
        accountType: "checking",
        accountName: "Primary Checking",
        balance: "0.00", // New users start with $0.00
        isActive: true,
      });

      await storage.createAccount({
        userId: user.id,
        accountNumber: `SAV${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
        accountType: "savings",
        accountName: "Savings Account", 
        balance: "0.00", // New users start with $0.00
        isActive: true,
      });

      req.session.userId = user.id;
      
      const { password, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // If 2FA is enabled, require the authenticator code before
      // establishing the session (verified via /api/auth/2fa/verify-login).
      const tfa = await storage.getTwoFactorAuth(user.id);
      if (user.twoFactorEnabled && tfa?.isEnabled) {
        return res.json({
          requires2fa: true,
          userId: user.id,
          message: "Enter the 6-digit code from your authenticator app to finish signing in.",
        });
      }

      // Update last login
      await storage.updateUserLastLogin(user.id);
      
      req.session.userId = user.id;
      
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Login failed" });
    }
  });

  // Verify a TOTP code against the user's stored 2FA secret
  async function verifyUserTotp(userId: number, code: unknown): Promise<boolean> {
    const tfa = await storage.getTwoFactorAuth(userId);
    if (!tfa?.secret) return false;
    try {
      return speakeasy.totp.verify({
        secret: tfa.secret,
        encoding: "base32",
        token: String(code || "").trim(),
        window: 1,
      });
    } catch {
      return false;
    }
  }

  // Second step of login for 2FA-enabled accounts
  app.post("/api/auth/2fa/verify-login", async (req, res) => {
    try {
      const userId = parseInt(req.body?.userId);
      const code = req.body?.code;
      if (!userId || !code) {
        return res.status(400).json({ message: "User and code are required" });
      }
      const user = await storage.getUser(userId);
      const tfa = await storage.getTwoFactorAuth(userId);
      if (!user || !user.twoFactorEnabled || !tfa?.isEnabled) {
        return res.status(400).json({ message: "2FA is not enabled for this account" });
      }
      if (!(await verifyUserTotp(userId, code))) {
        return res.status(401).json({ message: "Invalid authenticator code" });
      }
      await storage.updateUserLastLogin(user.id);
      req.session.userId = user.id;
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "2FA verification failed" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logout successful" });
    });
  });

  app.get("/api/auth/me", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const { password, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get user" });
    }
  });

  // KYC submission endpoint
  app.post("/api/kyc/submit", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      console.log("KYC submission received for user:", userId);
      console.log("Request body:", req.body);
      
      // Validate the request body
      const validatedData = kycSubmissionSchema.parse(req.body);
      console.log("Validated data:", validatedData);
      
      const {
        dateOfBirth,
        socialSecurityNumber,
        occupation,
        employerName,
        annualIncome,
        identityDocumentType,
        identityDocumentNumber,
        identityDocumentExpiry,
        proofOfAddressType,
        uploadedDocuments
      } = validatedData;

      // Update user with KYC information
      await storage.updateUserKYC(userId, {
        // `date` columns in Drizzle expect YYYY-MM-DD strings, not Date objects
        dateOfBirth: dateOfBirth.split("T")[0],
        socialSecurityNumber,
        occupation,
        employerName,
        annualIncome,
        identityDocumentType,
        identityDocumentNumber,
        identityDocumentExpiry: identityDocumentExpiry.split("T")[0],
        proofOfAddressType,
        kycStatus: "requires_review",
        kycSubmittedAt: new Date(),
        kycNotes: `Documents uploaded: ${uploadedDocuments?.join(", ") || "None"}`
      });

      res.json({ message: "KYC information submitted successfully" });
    } catch (error: any) {
      console.error("KYC submission error:", error);
      res.status(500).json({ message: error.message || "Failed to submit KYC information" });
    }
  });

  // Admin KYC approval endpoint
  app.post("/api/admin/kyc/approve/:userId", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { userId } = req.params;
      const { adminNotes } = req.body;

      await storage.updateUserKYC(parseInt(userId), {
        kycStatus: "verified",
        kycVerifiedAt: new Date(),
        kycNotes: adminNotes || "KYC approved by admin"
      });

      res.json({ message: "KYC approved successfully" });
    } catch (error: any) {
      console.error("KYC approval error:", error);
      res.status(500).json({ message: error.message || "Failed to approve KYC" });
    }
  });

  // Admin KYC rejection endpoint
  app.post("/api/admin/kyc/reject/:userId", requireAuth, requireAdmin, async (req, res) => {
    try {
      const { userId } = req.params;
      const { adminNotes } = req.body;

      await storage.updateUserKYC(parseInt(userId), {
        kycStatus: "rejected",
        kycNotes: adminNotes || "KYC rejected by admin"
      });

      res.json({ message: "KYC rejected" });
    } catch (error: any) {
      console.error("KYC rejection error:", error);
      res.status(500).json({ message: error.message || "Failed to reject KYC" });
    }
  });

  // Account routes
  app.get("/api/accounts", requireAuth, async (req, res) => {
    try {
      const accounts = await storage.getUserAccounts(req.session.userId!);
      res.json(accounts);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get accounts" });
    }
  });

  app.get("/api/accounts/:id", requireAuth, async (req, res) => {
    try {
      const accountId = parseInt(req.params.id);
      const account = await storage.getAccount(accountId);
      
      if (!account || account.userId !== req.session.userId!) {
        return res.status(404).json({ message: "Account not found" });
      }
      
      res.json(account);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get account" });
    }
  });

  // Account settings: rename and/or activate/deactivate (owner only)
  app.patch("/api/accounts/:id", requireAuth, async (req, res) => {
    try {
      const accountId = parseInt(req.params.id);
      const account = await storage.getAccount(accountId);
      if (!account || account.userId !== req.session.userId!) {
        return res.status(404).json({ message: "Account not found" });
      }

      const updates: { accountName?: string; isActive?: boolean } = {};
      if (req.body?.accountName !== undefined) {
        const name = String(req.body.accountName).trim();
        if (!name || name.length > 100) {
          return res.status(400).json({ message: "Account name must be 1–100 characters" });
        }
        updates.accountName = name;
      }
      if (req.body?.isActive !== undefined) {
        if (typeof req.body.isActive !== "boolean") {
          return res.status(400).json({ message: "isActive must be true or false" });
        }
        updates.isActive = req.body.isActive;
      }
      if (Object.keys(updates).length === 0) {
        return res.status(400).json({ message: "No settings to update" });
      }

      const updated = await storage.updateAccountSettings(accountId, updates);
      res.json(updated);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to update account settings" });
    }
  });

  // Transaction routes
  app.get("/api/transactions", requireAuth, async (req, res) => {
    try {
      const { accountId, limit = 50, offset = 0 } = req.query;
      const transactions = await storage.getUserTransactions(
        req.session.userId!,
        accountId ? parseInt(accountId as string) : undefined,
        parseInt(limit as string),
        parseInt(offset as string)
      );
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get transactions" });
    }
  });

  app.post("/api/transfers", requireAuth, async (req, res) => {
    try {
      const transferData = transferSchema.parse(req.body);
      
      // Verify accounts belong to user
      const fromAccount = await storage.getAccount(transferData.fromAccountId);
      const toAccount = await storage.getAccount(transferData.toAccountId);
      
      if (!fromAccount || fromAccount.userId !== req.session.userId!) {
        return res.status(404).json({ message: "Source account not found" });
      }
      
      if (!toAccount || toAccount.userId !== req.session.userId!) {
        return res.status(404).json({ message: "Destination account not found" });
      }

      if (!fromAccount.isActive) {
        return res.status(400).json({ message: "Source account is inactive. Reactivate it in Account Settings to transfer from it." });
      }
      if (!toAccount.isActive) {
        return res.status(400).json({ message: "Destination account is inactive. Reactivate it in Account Settings to transfer to it." });
      }

      // Check sufficient balance
      const amount = parseFloat(transferData.amount);
      if (isNaN(amount) || amount <= 0) {
        return res.status(400).json({ message: "Enter a valid amount greater than 0" });
      }
      if (transferData.fromAccountId === transferData.toAccountId) {
        return res.status(400).json({ message: "Source and destination accounts must be different" });
      }
      if (parseFloat(fromAccount.balance) < amount) {
        return res.status(400).json({ message: "Insufficient funds" });
      }

      // Tiered approval system based on amount
      // $5,000-$9,999: Standard approval
      // $10,000+: Enhanced approval with additional verification
      if (amount >= 5000) {
        const approvalType = amount >= 10000 ? "enhanced_large_transfer" : "large_transfer";
        // Create admin approval request for large transfers
        const approval = await storage.createAdminApproval({
          userId: req.session.userId!,
          transactionType: approvalType,
          transactionId: 0, // Will be updated after transaction creation
          amount: transferData.amount,
          currency: "USD",
          requestDetails: JSON.stringify({
            fromAccountId: transferData.fromAccountId,
            toAccountId: transferData.toAccountId,
            fromAccountName: fromAccount.accountName,
            toAccountName: toAccount.accountName,
            description: transferData.description,
            approvalTier: amount >= 10000 ? "enhanced" : "standard"
          })
        });

        // Create pending transaction
        const transaction = await storage.createTransaction({
          fromAccountId: transferData.fromAccountId,
          toAccountId: transferData.toAccountId,
          amount: transferData.amount,
          type: "transfer",
          description: `Large transfer from ${fromAccount.accountName} to ${toAccount.accountName} (pending approval)`,
          status: "pending",
          reference: `TXN${nanoid(10)}`,
        });

        // Update approval with transaction ID
        await storage.updateAdminApproval(approval.id, { transactionId: transaction.id });

        const approvalMessage = amount >= 10000 
          ? "Enhanced approval required for transfers over $10,000. Additional verification may be requested."
          : "Large transfer submitted for admin approval. You will be notified once approved.";
        
        res.json({
          ...transaction,
          approvalId: approval.id,
          message: approvalMessage
        });
      } else {
        // Process transfer immediately for smaller amounts
        const transaction = await storage.processTransfer({
          fromAccountId: transferData.fromAccountId,
          toAccountId: transferData.toAccountId,
          amount: transferData.amount,
          type: "transfer",
          description: transferData.description || `Transfer from ${fromAccount.accountName} to ${toAccount.accountName}`,
          status: "completed",
          reference: `TXN${nanoid(10)}`,
        });

        // Move the money between accounts
        await storage.updateAccountBalance(
          fromAccount.id,
          (parseFloat(fromAccount.balance) - amount).toFixed(2)
        );
        await storage.updateAccountBalance(
          toAccount.id,
          (parseFloat(toAccount.balance) + amount).toFixed(2)
        );

        res.json(transaction);
      }
    } catch (error: any) {
      if (error?.name === "ZodError") {
        return res.status(400).json({ message: error.issues?.[0]?.message || "Invalid transfer details" });
      }
      res.status(400).json({ message: error.message || "Transfer failed" });
    }
  });

  // Payee routes
  app.get("/api/payees", requireAuth, async (req, res) => {
    try {
      const payees = await storage.getUserPayees(req.session.userId!);
      res.json(payees);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get payees" });
    }
  });

  app.post("/api/payees", requireAuth, async (req, res) => {
    try {
      const payeeData = insertPayeeSchema.parse({
        ...req.body,
        userId: req.session.userId!,
      });
      
      const payee = await storage.createPayee(payeeData);
      res.json(payee);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to create payee" });
    }
  });

  // Bill payment routes
  app.get("/api/bill-payments", requireAuth, async (req, res) => {
    try {
      const billPayments = await storage.getUserBillPayments(req.session.userId!);
      res.json(billPayments);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get bill payments" });
    }
  });

  app.post("/api/bill-payments", requireAuth, async (req, res) => {
    try {
      const billData = billPaymentSchema.parse(req.body);
      
      // Verify account belongs to user
      const fromAccount = await storage.getAccount(billData.fromAccountId);
      if (!fromAccount || fromAccount.userId !== req.session.userId!) {
        return res.status(404).json({ message: "Account not found" });
      }

      // Verify payee belongs to user
      const payee = await storage.getPayee(billData.payeeId);
      if (!payee || payee.userId !== req.session.userId!) {
        return res.status(404).json({ message: "Payee not found" });
      }

      // Check sufficient balance
      const amount = parseFloat(billData.amount);
      if (parseFloat(fromAccount.balance) < amount) {
        return res.status(400).json({ message: "Insufficient funds" });
      }

      // Tiered approval system for bill payments
      // $2,500-$4,999: Standard approval
      // $5,000+: Enhanced approval with additional verification
      if (amount >= 2500) {
        const approvalType = amount >= 5000 ? "enhanced_bill_payment" : "large_bill_payment";
        
        // Create admin approval request for large bill payments
        const approval = await storage.createAdminApproval({
          userId: req.session.userId!,
          transactionType: approvalType,
          transactionId: 0, // Will be updated after bill payment creation
          amount: billData.amount,
          currency: "USD",
          requestDetails: JSON.stringify({
            payeeId: billData.payeeId,
            payeeName: payee.name,
            fromAccountId: billData.fromAccountId,
            fromAccountName: fromAccount.accountName,
            scheduledDate: billData.dueDate,
            approvalTier: amount >= 5000 ? "enhanced" : "standard"
          })
        });

        // Create pending bill payment
        const billPayment = await storage.createBillPayment({
          userId: req.session.userId!,
          payeeId: billData.payeeId,
          fromAccountId: billData.fromAccountId,
          amount: billData.amount,
          dueDate: new Date(billData.dueDate),
          description: billData.description || `Bill payment to ${payee.name}`,
          status: "pending_approval",
        });

        // Update approval with bill payment ID
        await storage.updateAdminApproval(approval.id, { transactionId: billPayment.id });

        const approvalMessage = amount >= 5000 
          ? "Enhanced approval required for bill payments over $5,000. Additional verification may be requested."
          : "Large bill payment submitted for admin approval. You will be notified once approved.";

        res.json({
          ...billPayment,
          approvalId: approval.id,
          message: approvalMessage
        });
      } else {
        // Process bill payment immediately for smaller amounts
        const billPayment = await storage.createBillPayment({
          userId: req.session.userId!,
          payeeId: billData.payeeId,
          fromAccountId: billData.fromAccountId,
          amount: billData.amount,
          dueDate: new Date(billData.dueDate),
          description: billData.description || `Bill payment to ${payee.name}`,
          status: "scheduled",
        });

        // Debit the paying account
        await storage.updateAccountBalance(
          fromAccount.id,
          (parseFloat(fromAccount.balance) - amount).toFixed(2)
        );

        res.json(billPayment);
      }
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Bill payment failed" });
    }
  });

  // Profile routes
  app.put("/api/profile", requireAuth, async (req, res) => {
    try {
      const profileData = profileUpdateSchema.parse(req.body);
      
      const updatedUser = await storage.updateUserProfile(req.session.userId!, profileData);
      
      const { password, ...userWithoutPassword } = updatedUser;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Profile update failed" });
    }
  });

  app.put("/api/profile/password", requireAuth, async (req, res) => {
    try {
      const passwordData = passwordUpdateSchema.parse(req.body);
      
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Verify current password
      const isValidPassword = await bcrypt.compare(passwordData.currentPassword, user.password);
      if (!isValidPassword) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(passwordData.newPassword, 10);
      
      await storage.updateUserPassword(req.session.userId!, hashedPassword);
      
      res.json({ message: "Password updated successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Password update failed" });
    }
  });

  // Statements route
  app.get("/api/statements/:accountId", requireAuth, async (req, res) => {
    try {
      const accountId = parseInt(req.params.accountId);
      const { startDate, endDate } = req.query;
      
      const account = await storage.getAccount(accountId);
      if (!account || account.userId !== req.session.userId!) {
        return res.status(404).json({ message: "Account not found" });
      }

      const transactions = await storage.getAccountTransactions(
        accountId,
        startDate as string,
        endDate as string
      );

      res.json({
        account,
        transactions,
        startDate,
        endDate,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to generate statement" });
    }
  });

  // Wire Transfers Routes
  app.get("/api/wire-transfers", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const wireTransfers = await storage.getUserWireTransfers(req.session.userId);
      res.json(wireTransfers);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get wire transfers" });
    }
  });

  app.post("/api/wire-transfers/domestic", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const wireData = domesticWireSchema.parse(req.body);
      
      // Calculate domestic wire fee - $25 per $500 or fraction thereof
      const amount = parseFloat(wireData.amount);
      const domesticFeeRate = 25.00; // $25 per $500
      const feeIncrement = 500.00;
      const domesticFee = Math.ceil(amount / feeIncrement) * domesticFeeRate;
      
      // Verify user has account and sufficient funds
      const account = await storage.getAccount(wireData.fromAccountId);
      if (!account || account.userId !== req.session.userId) {
        return res.status(404).json({ message: "Account not found" });
      }

      const currentBalance = parseFloat(account.balance);
      const feePaymentMethod = wireData.feePaymentMethod || "third_party";
      let feePaymentResult = null;
      let finalBalance = currentBalance;

      // Process fee payment based on method
      if (feePaymentMethod === "third_party") {
        // Process fee through third-party payment provider
        const paymentProvider = getThirdPartyPaymentProvider();
        feePaymentResult = await paymentProvider.processPayment(
          domesticFee,
          "USD",
          `Domestic wire transfer fee for ${wireData.recipientName}`
        );

        if (!feePaymentResult.success) {
          return res.status(400).json({ 
            message: "Third-party fee payment failed: " + (feePaymentResult.error || "Payment processing error")
          });
        }

        // Only deduct wire amount from sender's account (fee paid by third party)
        if (currentBalance < amount) {
          return res.status(400).json({ message: "Insufficient funds for wire transfer amount" });
        }
        finalBalance = currentBalance - amount;
      } else {
        // Traditional method: deduct both amount and fee from sender's account
        if (currentBalance < amount + domesticFee) {
          return res.status(400).json({ message: "Insufficient funds for wire transfer and fees" });
        }
        finalBalance = currentBalance - amount - domesticFee;
      }

      // Create wire transfer record
      const wirePurpose = [
        wireData.purpose,
        wireData.recipientBankAddress ? `Bank address: ${wireData.recipientBankAddress}` : "",
        wireData.feePayerId ? `Fee payer: ${wireData.feePayerId}` : "",
        wireData.reference ? `Ref: ${wireData.reference}` : "",
        wireData.instructions ? `Instructions: ${wireData.instructions}` : "",
      ].filter(Boolean).join(" | ");
      const wireTransfer = await storage.createWireTransfer({
        userId: req.session.userId,
        fromAccountId: wireData.fromAccountId,
        amount: wireData.amount,
        recipientName: wireData.recipientName,
        recipientAddress: wireData.recipientAddress,
        recipientAccount: wireData.recipientAccount,
        recipientBank: wireData.recipientBank,
        routingNumber: wireData.routingNumber,
        purpose: wirePurpose || undefined,
        isInternational: false,
        fee: domesticFee.toString(),
        feeTransactionId: feePaymentResult?.transactionId,
        feePaymentConfirmed: feePaymentMethod !== "third_party",
        status: "pending",
      });

      // Create admin approval request
      const approval = await storage.createAdminApproval({
        userId: req.session.userId,
        transactionType: "wire_transfer_domestic",
        transactionId: wireTransfer.id,
        amount: wireData.amount,
        currency: "USD",
        requestDetails: JSON.stringify({
          recipientName: wireData.recipientName,
          recipientAccountNumber: wireData.recipientAccount,
          recipientBankName: wireData.recipientBank,
          routingNumber: wireData.routingNumber,
          purpose: wireData.purpose,
          wireType: "domestic",
          fee: domesticFee.toString(),
          feePaymentMethod: feePaymentMethod
        })
      });

      // Don't update account balance yet - wait for approval
      wireTransfer.status = "pending_approval";
      
      // Create transaction record with pending status
      const transactionAmount = feePaymentMethod === "third_party" ? amount : amount + domesticFee;
      await storage.createTransaction({
        fromAccountId: wireData.fromAccountId,
        amount: transactionAmount.toString(),
        type: "wire_transfer",
        description: `Domestic wire transfer to ${wireData.recipientName} (pending approval)`,
        status: "pending",
        reference: `WIRE-${wireTransfer.id}`,
      });

      // Wire transfer will remain pending until admin confirms fee payment from third-party source
      // No automatic processing - admin must manually confirm fee payment before transfer can proceed

      res.json(wireTransfer);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to process domestic wire transfer" });
    }
  });

  app.post("/api/wire-transfers/international", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const wireData = internationalWireSchema.parse(req.body);
      
      // Calculate international wire fee - $45 per $500 or fraction thereof
      const amount = parseFloat(wireData.amount);
      const internationalFeeRate = 45.00; // $45 per $500
      const feeIncrement = 500.00;
      const internationalFee = Math.ceil(amount / feeIncrement) * internationalFeeRate;
      const targetCurrency = wireData.currency || "USD";
      const exchangeRate = targetCurrency === "USD" ? 1.0 : await getExchangeRate("USD", targetCurrency);
      
      // Verify user has account and sufficient funds
      const account = await storage.getAccount(wireData.fromAccountId);
      if (!account || account.userId !== req.session.userId) {
        return res.status(404).json({ message: "Account not found" });
      }

      const currentBalance = parseFloat(account.balance);
      const feePaymentMethod = wireData.feePaymentMethod || "third_party";
      let feePaymentResult = null;
      let finalBalance = currentBalance;

      // Process fee payment based on method
      if (feePaymentMethod === "third_party") {
        // Process fee through third-party payment provider
        const paymentProvider = getThirdPartyPaymentProvider();
        feePaymentResult = await paymentProvider.processPayment(
          internationalFee,
          "USD",
          `International wire transfer fee for ${wireData.recipientName} (${targetCurrency})`
        );

        if (!feePaymentResult.success) {
          return res.status(400).json({ 
            message: "Third-party fee payment failed: " + (feePaymentResult.error || "Payment processing error")
          });
        }

        // Only deduct wire amount from sender's account (fee paid by third party)
        if (currentBalance < amount) {
          return res.status(400).json({ message: "Insufficient funds for wire transfer amount" });
        }
        finalBalance = currentBalance - amount;
      } else {
        // Traditional method: deduct both amount and fee from sender's account
        if (currentBalance < amount + internationalFee) {
          return res.status(400).json({ message: "Insufficient funds for wire transfer and fees" });
        }
        finalBalance = currentBalance - amount - internationalFee;
      }

      // Create wire transfer record
      const wirePurposeIntl = [
        wireData.purpose,
        wireData.iban ? `IBAN: ${wireData.iban}` : "",
        wireData.recipientBankAddress ? `Bank address: ${wireData.recipientBankAddress}` : "",
        wireData.reference ? `Ref: ${wireData.reference}` : "",
        wireData.instructions ? `Instructions: ${wireData.instructions}` : "",
      ].filter(Boolean).join(" | ");
      const wireTransfer = await storage.createWireTransfer({
        userId: req.session.userId,
        fromAccountId: wireData.fromAccountId,
        amount: wireData.amount,
        recipientName: wireData.recipientName,
        recipientAddress: wireData.recipientAddress,
        recipientAccount: wireData.recipientAccount,
        recipientBank: wireData.recipientBank,
        swiftCode: wireData.swiftCode,
        purpose: wirePurposeIntl || undefined,
        isInternational: true,
        fee: internationalFee.toString(),
        feeTransactionId: feePaymentResult?.transactionId,
        feePaymentConfirmed: feePaymentMethod !== "third_party",
        status: "pending",
      });

      // Create admin approval request
      const approval = await storage.createAdminApproval({
        userId: req.session.userId,
        transactionType: "wire_transfer_international",
        transactionId: wireTransfer.id,
        amount: wireData.amount,
        currency: targetCurrency,
        requestDetails: JSON.stringify({
          recipientName: wireData.recipientName,
          recipientAccountNumber: wireData.recipientAccount,
          recipientBankName: wireData.recipientBank,
          swiftCode: wireData.swiftCode,
          iban: wireData.iban,
          purpose: wireData.purpose,
          wireType: "international",
          fee: internationalFee.toString(),
          feePaymentMethod: feePaymentMethod,
          exchangeRate: exchangeRate.toString()
        })
      });

      // Don't update account balance yet - wait for approval
      wireTransfer.status = "pending_approval";
      
      // Create transaction record with pending status
      const transactionAmount = feePaymentMethod === "third_party" ? amount : amount + internationalFee;
      await storage.createTransaction({
        fromAccountId: wireData.fromAccountId,
        amount: transactionAmount.toString(),
        type: "wire_transfer",
        description: `International wire transfer to ${wireData.recipientName} (${targetCurrency}) (pending approval)`,
        status: "pending",
        reference: `WIRE-${wireTransfer.id}`,
      });

      // Wire transfer will remain pending until admin confirms fee payment from third-party source
      // No automatic processing - admin must manually confirm fee payment before transfer can proceed

      res.json(wireTransfer);
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Failed to process international wire transfer" });
    }
  });

  app.get("/api/wire-transfers/:id", async (req, res) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }

    try {
      const wireTransfer = await storage.getWireTransfer(parseInt(req.params.id));
      if (!wireTransfer || wireTransfer.userId !== req.session.userId) {
        return res.status(404).json({ message: "Wire transfer not found" });
      }

      res.json(wireTransfer);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get wire transfer" });
    }
  });

  // Crypto API routes
  app.get("/api/crypto/prices", async (req, res) => {
    try {
      const symbols = ['BTC', 'ETH', 'USDT', 'USDC', 'LTC'];
      const prices = await cryptoService.getMultiplePrices(symbols);
      res.json(prices);
    } catch (error) {
      console.error("Crypto prices error:", error);
      res.status(500).json({ message: "Failed to fetch crypto prices" });
    }
  });

  app.get("/api/crypto/price/:symbol", async (req, res) => {
    try {
      const { symbol } = req.params;
      const price = await cryptoService.getCurrentPrice(symbol.toUpperCase());
      res.json({ symbol: symbol.toUpperCase(), price });
    } catch (error) {
      console.error("Crypto price error:", error);
      res.status(500).json({ message: "Failed to fetch crypto price" });
    }
  });

  app.get("/api/crypto/wallets", requireAuth, async (req, res) => {
    try {
      const wallets = await storage.getUserCryptoWallets(req.session.userId!);
      res.json(wallets);
    } catch (error) {
      console.error("Get crypto wallets error:", error);
      res.status(500).json({ message: "Failed to get crypto wallets" });
    }
  });

  app.post("/api/crypto/wallets", requireAuth, async (req, res) => {
    try {
      const { cryptocurrency } = req.body;
      
      if (!['BTC', 'ETH', 'USDT', 'USDC', 'LTC'].includes(cryptocurrency)) {
        return res.status(400).json({ message: "Unsupported cryptocurrency" });
      }

      const existingWallets = await storage.getUserCryptoWallets(req.session.userId!);
      const existingWallet = existingWallets.find(w => w.cryptocurrency === cryptocurrency);
      
      if (existingWallet) {
        return res.status(400).json({ message: `Wallet for ${cryptocurrency} already exists` });
      }

      const walletData = cryptoService.generateWalletAddress(cryptocurrency);
      
      const wallet = await storage.createCryptoWallet({
        userId: req.session.userId!,
        walletAddress: walletData.address,
        cryptocurrency,
        privateKey: walletData.privateKey,
        balance: "0.00000000"
      });

      res.json({
        id: wallet.id,
        walletAddress: wallet.walletAddress,
        cryptocurrency: wallet.cryptocurrency,
        balance: wallet.balance
      });
    } catch (error) {
      console.error("Create crypto wallet error:", error);
      res.status(500).json({ message: "Failed to create crypto wallet" });
    }
  });

  app.get("/api/crypto/transactions", requireAuth, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const transactions = await storage.getUserCryptoTransactions(req.session.userId!, limit, offset);
      res.json(transactions);
    } catch (error) {
      console.error("Get crypto transactions error:", error);
      res.status(500).json({ message: "Failed to get crypto transactions" });
    }
  });

  // --- Crypto deposit receipt uploads -------------------------------------
  // Receipts are stored on disk under uploads/receipts and served only
  // through the authenticated endpoint below (owner or admin).
  const receiptsDir = path.resolve(process.cwd(), "uploads", "receipts");
  fs.mkdirSync(receiptsDir, { recursive: true });
  const ALLOWED_RECEIPT_MIMES = ["image/png", "image/jpeg", "image/jpg", "image/webp", "application/pdf"];
  const receiptUpload = multer({
    storage: multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, receiptsDir),
      filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, `crypto-deposit-${Date.now()}-${Math.random().toString(36).slice(2, 10)}${ext}`);
      },
    }),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (ALLOWED_RECEIPT_MIMES.includes(file.mimetype)) cb(null, true);
      else cb(new Error("Unsupported receipt file type"));
    },
  }).single("receipt");
  const maybeUploadReceipt = (req: any, res: any, next: any) => {
    if (!req.is("multipart/form-data")) return next();
    receiptUpload(req, res, (err: any) => {
      if (err) {
        return res.status(400).json({
          message: err.code === "LIMIT_FILE_SIZE"
            ? "Receipt file is too large (max 5MB)"
            : "Receipt must be an image (PNG/JPG/WebP) or a PDF",
        });
      }
      next();
    });
  };

  app.post("/api/crypto/deposit", requireAuth, maybeUploadReceipt, async (req, res) => {
    const cleanupReceipt = () => {
      const f = (req as any).file;
      if (f?.path) fs.unlink(f.path, () => {});
    };
    try {
      const raw: any = req.body || {};
      const depositData = cryptoDepositSchema.parse({
        cryptocurrency: raw.cryptocurrency,
        usdAmount: raw.usdAmount,
        walletAddress: raw.walletAddress,
        bankAccountId: raw.bankAccountId !== undefined && raw.bankAccountId !== "" ? parseInt(raw.bankAccountId) : undefined,
      });

      // External-wallet deposit: the crypto must come from the user's
      // own external wallet, so a valid address for the chosen
      // cryptocurrency is required (format check matches withdrawals).
      const externalAddress = depositData.walletAddress.trim();
      if (!cryptoService.validateAddress(externalAddress, depositData.cryptocurrency)) {
        cleanupReceipt();
        return res.status(400).json({
          message: `Invalid ${depositData.cryptocurrency} wallet address. Enter the external wallet address you will send ${depositData.cryptocurrency} from.`
        });
      }

      const usdAmount = parseFloat(depositData.usdAmount);
      if (isNaN(usdAmount) || usdAmount <= 0) {
        cleanupReceipt();
        return res.status(400).json({ message: "Enter a valid USD amount greater than 0" });
      }

      // Deposits are external-wallet transfers only: the source address
      // must not be a Capital Bankers (internal) wallet — not the
      // user's own deposit wallet and not any other internal wallet.
      // EVM addresses are case-insensitive, so compare those lowercased.
      const isEvm = ["ETH", "USDT", "USDC"].includes(depositData.cryptocurrency.toUpperCase());
      const sameAddress = (a: string, b: string) =>
        isEvm ? a.toLowerCase() === b.toLowerCase() : a === b;
      const internalSource =
        (await storage.getCryptoWalletByAddress(externalAddress)) ||
        (isEvm ? await storage.getCryptoWalletByAddress(externalAddress.toLowerCase()) : undefined) ||
        (await storage.getUserCryptoWallets(req.session.userId!)).find(w =>
          sameAddress(w.walletAddress, externalAddress)
        );
      if (internalSource) {
        cleanupReceipt();
        return res.status(400).json({
          message: "Deposits must come from your own external wallet. The address you entered is a Capital Bankers wallet address."
        });
      }

      const currentPrice = await cryptoService.getCurrentPrice(depositData.cryptocurrency);
      const cryptoAmount = usdAmount / currentPrice;
      
      // Bank account is optional for external-wallet deposits; if one
      // is supplied (legacy clients), verify it belongs to the user.
      if (depositData.bankAccountId) {
        const account = await storage.getAccount(depositData.bankAccountId);
        if (!account || account.userId !== req.session.userId) {
          cleanupReceipt();
          return res.status(404).json({ message: "Account not found" });
        }
      }

      const wallets = await storage.getUserCryptoWallets(req.session.userId!);
      let wallet = wallets.find(w => w.cryptocurrency === depositData.cryptocurrency);
      
      if (!wallet) {
        const walletData = cryptoService.generateWalletAddress(depositData.cryptocurrency);
        wallet = await storage.createCryptoWallet({
          userId: req.session.userId!,
          walletAddress: walletData.address,
          cryptocurrency: depositData.cryptocurrency,
          privateKey: walletData.privateKey,
          balance: "0.00000000"
        });
      }

      // Destination: the admin-configured platform receiving wallet for
      // this coin/network when set, otherwise the user's own wallet.
      const receiving = await getReceivingWallet(depositData.cryptocurrency);
      const destinationAddress = receiving?.address || wallet.walletAddress;
      const destinationNetwork = receiving?.network || getCryptoNetwork(depositData.cryptocurrency, destinationAddress);

      // Belt-and-braces: source and destination must be different wallets
      if (sameAddress(destinationAddress, externalAddress) || sameAddress(wallet.walletAddress, externalAddress)) {
        cleanupReceipt();
        return res.status(400).json({
          message: "Deposits must come from your own external wallet, not your Capital Bankers deposit wallet."
        });
      }

      const uploadedReceipt = (req as any).file as Express.Multer.File | undefined;
      const transaction = await storage.createCryptoTransaction({
        userId: req.session.userId!,
        walletId: wallet.id,
        type: "deposit",
        cryptocurrency: depositData.cryptocurrency,
        amount: cryptoAmount.toFixed(8),
        fromAddress: externalAddress,
        toAddress: destinationAddress,
        receiptFileName: uploadedReceipt?.filename,
        receiptMimeType: uploadedReceipt?.mimetype,
        status: "pending_approval"
      });

      // Create admin approval request
      const approval = await storage.createAdminApproval({
        userId: req.session.userId!,
        transactionType: "crypto_deposit",
        transactionId: transaction.id,
        amount: usdAmount.toFixed(2),
        currency: "USD",
        requestDetails: JSON.stringify({
          cryptocurrency: depositData.cryptocurrency,
          cryptoAmount: cryptoAmount.toFixed(8),
          usdAmount: usdAmount.toFixed(2),
          exchangeRate: currentPrice.toFixed(8),
          walletAddress: destinationAddress,
          destinationAddress,
          network: destinationNetwork,
          fromAddress: externalAddress,
          bankAccountId: depositData.bankAccountId,
          hasReceipt: !!uploadedReceipt,
          receiptFileName: uploadedReceipt?.filename ?? null
        })
      });

      res.json({
        ...transaction,
        approvalId: approval.id,
        cryptoAmount: cryptoAmount.toFixed(8),
        usdAmount: usdAmount.toFixed(2),
        exchangeRate: currentPrice,
        fromAddress: externalAddress,
        depositAddress: destinationAddress,
        network: destinationNetwork,
        message: `External wallet deposit initiated: send ${cryptoAmount.toFixed(8)} ${depositData.cryptocurrency} via the ${destinationNetwork} network from ${externalAddress} to ${destinationAddress}. The deposit will be credited after admin approval.`
      });
    } catch (error: any) {
      console.error("Crypto deposit error:", error);
      cleanupReceipt();
      if (error?.name === "ZodError") {
        return res.status(400).json({ message: error.issues?.[0]?.message || "Invalid deposit details" });
      }
      res.status(500).json({ message: "Failed to process crypto deposit" });
    }
  });

  // --- Platform receiving wallets (admin-configured destinations) -------
  // Admins set one receiving wallet per coin/network in system settings.
  // Deposits then direct users to send external crypto to that address;
  // balances are still credited to each user's own wallet record.
  async function getReceivingWallet(coinRaw: string) {
    const coin = coinRaw.toUpperCase();
    const addrSetting = await storage.getSystemSetting(`crypto_receiving_wallet_${coin}`);
    const address = addrSetting?.value?.trim();
    if (!address) return null;
    const netSetting = await storage.getSystemSetting(`crypto_receiving_network_${coin}`);
    return {
      cryptocurrency: coin,
      address,
      network: netSetting?.value?.trim() || getCryptoNetwork(coin, address),
    };
  }

  async function upsertSystemSetting(key: string, value: string, description: string, adminId: number) {
    const existing = await storage.getSystemSetting(key);
    if (existing) return storage.updateSystemSetting(key, value, adminId);
    return storage.createSystemSetting({ key, value, category: "crypto", description, isEditable: true, updatedBy: adminId });
  }

  // Current receiving wallets (only coins an admin has configured)
  app.get("/api/crypto/receiving-wallets", requireAuth, async (req, res) => {
    try {
      const out: Record<string, { cryptocurrency: string; address: string; network: string }> = {};
      for (const coin of SUPPORTED_CRYPTO_COINS) {
        const rw = await getReceivingWallet(coin);
        if (rw) out[coin] = rw;
      }
      res.json(out);
    } catch (error) {
      console.error("Get receiving wallets error:", error);
      res.status(500).json({ message: "Failed to get receiving wallets" });
    }
  });

  // All coins + current receiving wallet config (admin dashboard)
  app.get("/api/admin/crypto/receiving-wallets", requireAuth, requireAdmin, async (req, res) => {
    try {
      const rows = [];
      for (const coin of SUPPORTED_CRYPTO_COINS) {
        const rw = await getReceivingWallet(coin);
        rows.push({
          cryptocurrency: coin,
          address: rw?.address ?? null,
          network: rw?.network ?? getCryptoNetwork(coin),
          networks: CRYPTO_NETWORKS[coin] ?? [],
        });
      }
      res.json(rows);
    } catch (error) {
      console.error("Get admin receiving wallets error:", error);
      res.status(500).json({ message: "Failed to get receiving wallets" });
    }
  });

  // Change the receiving wallet for a coin (admin only)
  app.patch("/api/admin/crypto/receiving-wallet", requireAuth, requireAdmin, async (req, res) => {
    try {
      const coin = String(req.body?.cryptocurrency || "").toUpperCase();
      const address = String(req.body?.address || "").trim();
      if (!(SUPPORTED_CRYPTO_COINS as readonly string[]).includes(coin)) {
        return res.status(400).json({ message: `Unsupported cryptocurrency: ${coin}` });
      }
      if (!address || !cryptoService.validateAddress(address, coin)) {
        return res.status(400).json({ message: `Invalid ${coin} receiving wallet address` });
      }
      const derivedNetwork = getCryptoNetwork(coin, address);
      const network = String(req.body?.network || "").trim() || derivedNetwork;
      if (!(CRYPTO_NETWORKS[coin] ?? []).includes(network)) {
        return res.status(400).json({ message: `Unsupported network "${network}" for ${coin}. Supported: ${(CRYPTO_NETWORKS[coin] ?? []).join(", ")}` });
      }
      if (network !== derivedNetwork) {
        return res.status(400).json({ message: `Network ${network} does not match the ${coin} address format (expected ${derivedNetwork})` });
      }
      await upsertSystemSetting(`crypto_receiving_wallet_${coin}`, address, `Platform ${coin} receiving wallet address for external deposits`, req.session.userId!);
      await upsertSystemSetting(`crypto_receiving_network_${coin}`, network, `Network for platform ${coin} receiving wallet`, req.session.userId!);
      await storage.createAdminLog({
        adminUserId: req.session.userId!,
        action: "update_crypto_receiving_wallet",
        targetTable: "system_settings",
        newValues: JSON.stringify({ cryptocurrency: coin, address, network }),
        ipAddress: req.ip,
        userAgent: req.get("User-Agent"),
      });
      res.json({ cryptocurrency: coin, address, network });
    } catch (error) {
      console.error("Update receiving wallet error:", error);
      res.status(500).json({ message: "Failed to update receiving wallet" });
    }
  });

  // Serve a deposit receipt file (owner or admin only) so admins can
  // view the uploaded receipt from the admin dashboard before confirming.
  app.get("/api/crypto/transactions/:id/receipt", requireAuth, async (req, res) => {
    try {
      const tx = await storage.getCryptoTransaction(parseInt(req.params.id));
      if (!tx) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      const user = await storage.getUser(req.session.userId!);
      const isAdmin = user?.role === "admin" || user?.role === "super_admin";
      if (tx.userId !== req.session.userId && !isAdmin) {
        return res.status(403).json({ message: "Access denied" });
      }
      if (!tx.receiptFileName) {
        return res.status(404).json({ message: "No receipt uploaded for this deposit" });
      }
      const filePath = path.join(receiptsDir, path.basename(tx.receiptFileName));
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: "Receipt file not found" });
      }
      if (tx.receiptMimeType) res.type(tx.receiptMimeType);
      res.setHeader("Content-Disposition", `inline; filename="${path.basename(tx.receiptFileName)}"`);
      res.sendFile(filePath);
    } catch (error) {
      console.error("Get receipt error:", error);
      res.status(500).json({ message: "Failed to load receipt" });
    }
  });

  app.post("/api/crypto/withdraw", requireAuth, async (req, res) => {
    try {
      const withdrawalData = cryptoWithdrawalSchema.parse(req.body);
      
      const currentPrice = await cryptoService.getCurrentPrice(withdrawalData.cryptocurrency);
      const cryptoAmount = parseFloat(withdrawalData.cryptoAmount);
      const usdAmount = cryptoAmount * currentPrice;

      if (isNaN(cryptoAmount) || cryptoAmount <= 0) {
        return res.status(400).json({ message: "Enter a valid crypto amount greater than 0" });
      }

      // Bank account is optional for external-wallet withdrawals; if one
      // is supplied (legacy clients), verify it belongs to the user.
      if (withdrawalData.bankAccountId) {
        const account = await storage.getAccount(withdrawalData.bankAccountId);
        if (!account || account.userId !== req.session.userId) {
          return res.status(404).json({ message: "Account not found" });
        }
      }

      const wallets = await storage.getUserCryptoWallets(req.session.userId!);
      const wallet = wallets.find(w => w.cryptocurrency === withdrawalData.cryptocurrency);
      
      if (!wallet) {
        return res.status(404).json({ message: "Crypto wallet not found" });
      }

      const walletBalance = parseFloat(wallet.balance);
      const networkFee = cryptoService.calculateNetworkFee(withdrawalData.cryptocurrency);
      
      if (walletBalance < cryptoAmount + networkFee) {
        return res.status(400).json({ message: "Insufficient crypto balance" });
      }

      if (!cryptoService.validateAddress(withdrawalData.toAddress, withdrawalData.cryptocurrency)) {
        return res.status(400).json({ message: "Invalid destination address" });
      }

      const transaction = await storage.createCryptoTransaction({
        userId: req.session.userId!,
        walletId: wallet.id,
        type: "withdrawal",
        cryptocurrency: withdrawalData.cryptocurrency,
        amount: cryptoAmount.toFixed(8),
        fromAddress: wallet.walletAddress,
        toAddress: withdrawalData.toAddress,
        networkFee: networkFee.toFixed(8),
        status: "pending_approval"
      });

      // Create admin approval request
      const approval = await storage.createAdminApproval({
        userId: req.session.userId!,
        transactionType: "crypto_withdrawal",
        transactionId: transaction.id,
        amount: usdAmount.toFixed(2),
        currency: "USD",
        requestDetails: JSON.stringify({
          cryptocurrency: withdrawalData.cryptocurrency,
          cryptoAmount: cryptoAmount.toFixed(8),
          usdAmount: usdAmount.toFixed(2),
          exchangeRate: currentPrice.toFixed(8),
          fromAddress: wallet.walletAddress,
          toAddress: withdrawalData.toAddress,
          networkFee: networkFee.toFixed(8),
          bankAccountId: withdrawalData.bankAccountId,
          notes: withdrawalData.notes
        })
      });

      res.json({
        ...transaction,
        approvalId: approval.id,
        message: "Crypto withdrawal request submitted for admin approval. You will be notified once approved."
      });
    } catch (error: any) {
      console.error("Crypto withdrawal error:", error);
      if (error?.name === "ZodError") {
        return res.status(400).json({ message: error.issues?.[0]?.message || "Invalid withdrawal details" });
      }
      res.status(500).json({ message: "Failed to process crypto withdrawal" });
    }
  });

  // Admin middleware
  function requireAdmin(req: any, res: any, next: any) {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }
    
    storage.getUser(req.session.userId).then(user => {
      if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
        return res.status(403).json({ message: "Admin access required" });
      }
      next();
    }).catch(() => {
      res.status(500).json({ message: "Authorization check failed" });
    });
  }

  // Admin approval routes
  // Attach receipt info for crypto deposits so admins can view the
  // uploaded receipt before confirming from the dashboard.
  async function withReceiptInfo(approval: any) {
    if (approval.transactionType !== "crypto_deposit") return approval;
    try {
      const tx = await storage.getCryptoTransaction(approval.transactionId);
      return { ...approval, hasReceipt: !!tx?.receiptFileName, receiptFileName: tx?.receiptFileName ?? null };
    } catch {
      return { ...approval, hasReceipt: false, receiptFileName: null };
    }
  }

  app.get("/api/admin/approvals/pending", requireAdmin, async (req, res) => {
    try {
      const approvals = await storage.getPendingApprovals();
      res.json(await Promise.all(approvals.map(withReceiptInfo)));
    } catch (error) {
      console.error("Get pending approvals error:", error);
      res.status(500).json({ message: "Failed to get pending approvals" });
    }
  });

  app.get("/api/admin/approvals/:id", requireAdmin, async (req, res) => {
    try {
      const approval = await storage.getAdminApproval(parseInt(req.params.id));
      if (!approval) {
        return res.status(404).json({ message: "Approval not found" });
      }
      res.json(await withReceiptInfo(approval));
    } catch (error) {
      console.error("Get approval error:", error);
      res.status(500).json({ message: "Failed to get approval" });
    }
  });

  app.patch("/api/admin/approvals/:id", requireAdmin, async (req, res) => {
    try {
      const { status, adminNotes, rejectionReason } = req.body;
      
      if (!["approved", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid approval status" });
      }

      const approval = await storage.getAdminApproval(parseInt(req.params.id));
      if (!approval) {
        return res.status(404).json({ message: "Approval not found" });
      }

      if (approval.status !== "pending") {
        return res.status(400).json({ message: "Approval already processed" });
      }

      const updatedApproval = await storage.updateApprovalStatus(
        parseInt(req.params.id),
        status,
        req.session.userId!,
        adminNotes,
        rejectionReason
      );

      // Process the approved transaction
      if (status === "approved") {
        await processApprovedTransaction(updatedApproval);
      }

      await storage.createDepositWithdrawalLog({
        userId: approval.userId,
        approvalId: approval.id,
        transactionType: approval.transactionType,
        amount: approval.amount,
        currency: approval.currency || "USD",
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'] || "",
        status: status,
        processingNotes: adminNotes || ""
      });

      res.json(updatedApproval);
    } catch (error) {
      console.error("Update approval error:", error);
      res.status(500).json({ message: "Failed to update approval" });
    }
  });

  app.get("/api/user/approvals", requireAuth, async (req, res) => {
    try {
      const approvals = await storage.getUserPendingApprovals(req.session.userId!);
      res.json(approvals);
    } catch (error) {
      console.error("Get user approvals error:", error);
      res.status(500).json({ message: "Failed to get user approvals" });
    }
  });

  // Process approved transactions
  async function processApprovedTransaction(approval: any) {
    try {
      const details = approval.requestDetails ? JSON.parse(approval.requestDetails) : {};
      const amount = parseFloat(approval.amount);

      if (approval.transactionType === "crypto_deposit") {
        // Update crypto wallet balance
        const wallets = await storage.getUserCryptoWallets(approval.userId);
        const wallet = wallets.find(w => w.cryptocurrency === details.cryptocurrency);

        if (wallet) {
          const currentBalance = parseFloat(wallet.balance);
          const newBalance = currentBalance + parseFloat(details.cryptoAmount);
          await storage.updateCryptoWalletBalance(wallet.id, newBalance.toFixed(8));
        }

        // Update transaction status
        await storage.updateCryptoTransactionStatus(approval.transactionId, "completed");

      } else if (approval.transactionType === "crypto_withdrawal") {
        // Debit the crypto wallet (amount + network fee)
        const wallets = await storage.getUserCryptoWallets(approval.userId);
        const wallet = wallets.find(w => w.cryptocurrency === details.cryptocurrency);
        if (wallet) {
          const debit = parseFloat(details.cryptoAmount) + parseFloat(details.networkFee || "0");
          const newBalance = parseFloat(wallet.balance) - debit;
          await storage.updateCryptoWalletBalance(wallet.id, newBalance.toFixed(8));
        }

        await storage.updateCryptoTransactionStatus(approval.transactionId, "completed");

        // Credit bank account with the USD value
        const bankAccountId = details.bankAccountId;
        if (bankAccountId) {
          const account = await storage.getAccount(bankAccountId);
          if (account) {
            const currentBalance = parseFloat(account.balance);
            const newBalance = currentBalance + parseFloat(details.usdAmount);
            await storage.updateAccountBalance(account.id, newBalance.toFixed(2));
          }
        }
      } else if (approval.transactionType === "large_transfer" || approval.transactionType === "enhanced_large_transfer") {
        const fromAccount = await storage.getAccount(details.fromAccountId);
        const toAccount = await storage.getAccount(details.toAccountId);
        if (fromAccount && toAccount) {
          await storage.updateAccountBalance(fromAccount.id, (parseFloat(fromAccount.balance) - amount).toFixed(2));
          await storage.updateAccountBalance(toAccount.id, (parseFloat(toAccount.balance) + amount).toFixed(2));
        }
        await storage.updateTransactionStatus(approval.transactionId, "completed");
      } else if (approval.transactionType === "large_bill_payment" || approval.transactionType === "enhanced_bill_payment") {
        const fromAccount = await storage.getAccount(details.fromAccountId);
        if (fromAccount) {
          await storage.updateAccountBalance(fromAccount.id, (parseFloat(fromAccount.balance) - amount).toFixed(2));
        }
        await storage.updateBillPaymentStatus(approval.transactionId, "completed");
      } else if (approval.transactionType === "wire_transfer_domestic" || approval.transactionType === "wire_transfer_international") {
        const wire = await storage.getWireTransfer(approval.transactionId);
        if (wire) {
          const fromAccount = await storage.getAccount(wire.fromAccountId);
          if (fromAccount) {
            const totalDebit = amount + (details.feePaymentMethod === "third_party" ? 0 : parseFloat(wire.fee || "0"));
            await storage.updateAccountBalance(fromAccount.id, (parseFloat(fromAccount.balance) - totalDebit).toFixed(2));
          }
        }
        await storage.processWireTransfer(approval.transactionId);
      } else if (approval.transactionType === "zelle_deposit" || approval.transactionType === "paypal_deposit") {
        let accountId = details.accountId;
        if (!accountId) {
          const accounts = await storage.getUserAccounts(approval.userId);
          accountId = accounts[0]?.id;
        }
        if (accountId) {
          const account = await storage.getAccount(accountId);
          if (account) {
            await storage.updateAccountBalance(account.id, (parseFloat(account.balance) + amount).toFixed(2));
          }
        }
        await storage.updatePaymentTransactionStatus(approval.transactionId, "completed");
      }
    } catch (error) {
      console.error("Process approved transaction error:", error);
    }
  }

  // Payment Provider Routes
  // Frontend deposit modals expect depositEmail/minDeposit/... aliases;
  // expose them derived from the provider columns + configuration JSON.
  function providerWithAliases(p: any) {
    let cfg: any = {};
    try { cfg = p.configuration ? JSON.parse(p.configuration) : {}; } catch { cfg = {}; }
    return {
      ...p,
      minDeposit: p.minAmount ?? cfg.minDeposit ?? "10.00",
      maxDeposit: p.maxAmount ?? cfg.maxDeposit ?? "10000.00",
      depositEmail: cfg.depositEmail || "",
      depositPhone: cfg.depositPhone || "",
      instructions: cfg.instructions || `Send your deposit via ${p.providerName} and submit the amount for admin approval.`,
    };
  }

  app.get("/api/payment-providers", requireAuth, async (req, res) => {
    try {
      const providers = await storage.getPaymentProviders(true); // Only active providers
      res.json(Array.isArray(providers) ? providers.map(providerWithAliases) : providers);
    } catch (error) {
      console.error("Get payment providers error:", error);
      res.status(500).json({ message: "Failed to get payment providers" });
    }
  });

  app.get("/api/payment-providers/:type", requireAuth, async (req, res) => {
    try {
      const provider = await storage.getPaymentProviderByType(req.params.type);
      if (!provider) {
        return res.status(404).json({ message: "Payment provider not found" });
      }
      res.json(providerWithAliases(provider));
    } catch (error) {
      console.error("Get payment provider error:", error);
      res.status(500).json({ message: "Failed to get payment provider" });
    }
  });

  // Zelle Deposit Route
  app.post("/api/payment/zelle/deposit", requireAuth, async (req, res) => {
    try {
      const depositData = zelleDepositSchema.parse(req.body);
      const userId = req.session.userId!;

      // Get Zelle provider
      const provider = await storage.getPaymentProviderByType('zelle');
      if (!provider || !provider.isActive) {
        return res.status(400).json({ message: "Zelle deposits are currently unavailable" });
      }

      // Validate amount limits
      const amount = parseFloat(depositData.amount);
      const minDeposit = provider.minAmount ? parseFloat(provider.minAmount) : 10;
      const maxDeposit = provider.maxAmount ? parseFloat(provider.maxAmount) : 10000;
      if (amount < minDeposit || amount > maxDeposit) {
        return res.status(400).json({
          message: `Amount must be between $${minDeposit} and $${maxDeposit}`
        });
      }

      const senderEmail = depositData.senderEmail || depositData.email;
      const senderPhone = depositData.senderPhone || depositData.phone;

      // Create payment transaction with approval requirement
      const transaction = await storage.createPaymentTransaction({
        userId,
        providerId: provider.id,
        transactionType: 'deposit',
        amount: depositData.amount,
        payerEmail: senderEmail,
        payerPhone: senderPhone,
        description: senderEmail ? `Zelle deposit from ${senderEmail}` : "Zelle deposit",
        status: 'pending_approval'
      });

      // Create admin approval request for all Zelle deposits
      const approval = await storage.createAdminApproval({
        userId,
        transactionType: "zelle_deposit",
        transactionId: transaction.id,
        amount: depositData.amount,
        currency: "USD",
        requestDetails: JSON.stringify({
          senderEmail,
          senderPhone,
          accountId: depositData.accountId,
          processingFee: provider.processingFee
        })
      });

      res.json({ 
        message: "Zelle deposit submitted for admin approval. You will be notified once approved.", 
        transactionId: transaction.id,
        approvalId: approval.id
      });
    } catch (error) {
      console.error("Zelle deposit error:", error);
      res.status(500).json({ message: "Failed to process Zelle deposit" });
    }
  });

  // PayPal Deposit Route
  app.post("/api/payment/paypal/deposit", requireAuth, async (req, res) => {
    try {
      const depositData = paypalDepositSchema.parse(req.body);
      const userId = req.session.userId!;

      // Get PayPal provider
      const provider = await storage.getPaymentProviderByType('paypal');
      if (!provider || !provider.isActive) {
        return res.status(400).json({ message: "PayPal deposits are currently unavailable" });
      }

      // Validate amount limits
      const amount = parseFloat(depositData.amount);
      const minDeposit = provider.minAmount ? parseFloat(provider.minAmount) : 10;
      const maxDeposit = provider.maxAmount ? parseFloat(provider.maxAmount) : 10000;
      if (amount < minDeposit || amount > maxDeposit) {
        return res.status(400).json({
          message: `Amount must be between $${minDeposit} and $${maxDeposit}`
        });
      }

      const senderEmail = depositData.senderEmail || depositData.email;

      // Create payment transaction with approval requirement
      const transaction = await storage.createPaymentTransaction({
        userId,
        providerId: provider.id,
        transactionType: 'deposit',
        amount: depositData.amount,
        payerEmail: senderEmail,
        description: `PayPal deposit from ${senderEmail}`,
        status: 'pending_approval'
      });

      // Create admin approval request for all PayPal deposits
      const approval = await storage.createAdminApproval({
        userId,
        transactionType: "paypal_deposit",
        transactionId: transaction.id,
        amount: depositData.amount,
        currency: "USD",
        requestDetails: JSON.stringify({
          senderEmail,
          accountId: depositData.accountId,
          processingFee: provider.processingFee
        })
      });

      res.json({ 
        message: "PayPal deposit submitted for admin approval. You will be notified once approved.", 
        transactionId: transaction.id,
        approvalId: approval.id
      });
    } catch (error) {
      console.error("PayPal deposit error:", error);
      res.status(500).json({ message: "Failed to process PayPal deposit" });
    }
  });

  // Payment Transactions Route
  app.get("/api/payment-transactions", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const transactions = await storage.getUserPaymentTransactions(userId, limit, offset);
      res.json(transactions);
    } catch (error) {
      console.error("Get payment transactions error:", error);
      res.status(500).json({ message: "Failed to get payment transactions" });
    }
  });

  // Admin API routes
  app.get("/api/admin/users", requireAuth, requireAdmin, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const users = await storage.getAllUsers(limit, offset);
      res.json(users);
    } catch (error) {
      console.error("Get all users error:", error);
      res.status(500).json({ message: "Failed to get users" });
    }
  });

  app.put("/api/admin/users/:userId", requireAuth, requireAdmin, async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const updateData = adminUserUpdateSchema.parse(req.body);
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      await storage.createAdminLog({
        adminUserId: req.session.userId!,
        targetUserId: userId,
        action: "user_updated",
        targetTable: "user",
        targetRecordId: userId,
        oldValues: JSON.stringify({
          role: user.role,
          status: user.status,
          firstName: user.firstName,
          lastName: user.lastName
        }),
        newValues: JSON.stringify(updateData),
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      await storage.updateUserProfile(userId, {
        firstName: updateData.firstName,
        lastName: updateData.lastName,
        email: updateData.email,
        phone: updateData.phone,
        address: updateData.address
      });

      if (updateData.role) {
        await storage.updateUserRole(userId, updateData.role);
      }
      if (updateData.status) {
        await storage.updateUserStatus(userId, updateData.status);
      }

      res.json({ message: "User updated successfully" });
    } catch (error) {
      console.error("Update user error:", error);
      res.status(500).json({ message: "Failed to update user" });
    }
  });

  // Admin: list a user's bank accounts (for balance adjustment UI)
  app.get("/api/admin/users/:userId/accounts", requireAuth, requireAdmin, async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const accounts = await storage.getUserAccounts(userId);
      res.json(accounts);
    } catch (error) {
      console.error("Get user accounts (admin) error:", error);
      res.status(500).json({ message: "Failed to get user accounts" });
    }
  });

  // Admin: adjust (credit/debit) a user's account balance by a signed amount.
  // Positive amount credits the account, negative debits it. The adjustment
  // is recorded as a transaction and in the admin audit log.
  app.post("/api/admin/users/:userId/accounts/:accountId/adjustments", requireAuth, requireAdmin, async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const accountId = parseInt(req.params.accountId);
      const amount = parseFloat(req.body?.amount);
      const description = String(req.body?.description || "Admin balance adjustment");

      if (isNaN(amount) || amount === 0) {
        return res.status(400).json({ message: "Enter a non-zero amount (positive to credit, negative to debit)" });
      }
      if (Math.abs(amount) > 1000000) {
        return res.status(400).json({ message: "Adjustment amount is too large" });
      }

      const account = await storage.getAccount(accountId);
      if (!account || account.userId !== userId) {
        return res.status(404).json({ message: "Account not found for this user" });
      }

      const balanceBefore = parseFloat(account.balance);
      const balanceAfter = balanceBefore + amount;
      if (balanceAfter < 0) {
        return res.status(400).json({ message: "Adjustment would make the account balance negative" });
      }

      await storage.updateAccountBalance(accountId, balanceAfter.toFixed(2));
      const transaction = await storage.createTransaction({
        fromAccountId: amount < 0 ? accountId : null,
        toAccountId: amount > 0 ? accountId : null,
        amount: Math.abs(amount).toFixed(2),
        type: "admin_adjustment",
        description,
        status: "completed",
        reference: `ADM-${nanoid(10)}`,
      });
      await storage.createAdminLog({
        adminUserId: req.session.userId!,
        action: amount > 0 ? "balance_credit" : "balance_debit",
        targetUserId: userId,
        targetTable: "accounts",
        targetRecordId: accountId,
        oldValues: JSON.stringify({ balance: balanceBefore.toFixed(2) }),
        newValues: JSON.stringify({ balance: balanceAfter.toFixed(2), amount: amount.toFixed(2), description, transactionId: transaction.id }),
        ipAddress: req.ip,
        userAgent: req.get("User-Agent"),
      });

      const updated = await storage.getAccount(accountId);
      res.json({ account: updated, transaction, balanceBefore: balanceBefore.toFixed(2), balanceAfter: balanceAfter.toFixed(2) });
    } catch (error) {
      console.error("Balance adjustment error:", error);
      res.status(500).json({ message: "Failed to adjust balance" });
    }
  });

  app.get("/api/admin/transactions", requireAuth, requireAdmin, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const transactions = await storage.getAllTransactions(limit, offset);
      res.json(transactions);
    } catch (error) {
      console.error("Get all transactions error:", error);
      res.status(500).json({ message: "Failed to get transactions" });
    }
  });

  app.get("/api/admin/wire-transfers", requireAuth, requireAdmin, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const wireTransfers = await storage.getAllWireTransfers(limit, offset);
      res.json(wireTransfers);
    } catch (error) {
      console.error("Get all wire transfers error:", error);
      res.status(500).json({ message: "Failed to get wire transfers" });
    }
  });

  app.put("/api/admin/wire-transfers/:id", requireAuth, requireAdmin, async (req, res) => {
    try {
      const wireTransferId = parseInt(req.params.id);
      const updateData = adminWireTransferUpdateSchema.parse(req.body);
      
      const wireTransfer = await storage.getWireTransfer(wireTransferId);
      if (!wireTransfer) {
        return res.status(404).json({ message: "Wire transfer not found" });
      }

      await storage.createAdminLog({
        adminUserId: req.session.userId!,
        action: "wire_transfer_updated",
        targetTable: "wire_transfer",
        targetRecordId: wireTransferId,
        oldValues: JSON.stringify({
          status: wireTransfer.status,
          confirmationNumber: wireTransfer.confirmationNumber
        }),
        newValues: JSON.stringify(updateData),
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      const updatedWireTransfer = await storage.updateWireTransferStatus(
        wireTransferId, 
        updateData.status, 
        updateData.confirmationNumber
      );

      res.json(updatedWireTransfer);
    } catch (error) {
      console.error("Update wire transfer error:", error);
      res.status(500).json({ message: "Failed to update wire transfer" });
    }
  });

  // Confirm wire transfer fee payment
  app.post("/api/admin/wire-transfers/:id/confirm-fee", requireAuth, requireAdmin, async (req: any, res) => {
    try {
      const wireTransferId = parseInt(req.params.id);
      const { feeTransactionId } = req.body;
      
      const wireTransfer = await storage.getWireTransfer(wireTransferId);
      if (!wireTransfer) {
        return res.status(404).json({ message: "Wire transfer not found" });
      }
      
      if (wireTransfer.feePaymentConfirmed) {
        return res.status(400).json({ message: "Fee payment already confirmed" });
      }

      await storage.createAdminLog({
        adminUserId: req.session.userId!,
        action: "fee_payment_confirmed",
        targetTable: "wire_transfer",
        targetRecordId: wireTransferId,
        oldValues: JSON.stringify({
          feePaymentStatus: wireTransfer.feePaymentConfirmed,
          status: wireTransfer.status
        }),
        newValues: JSON.stringify({
          feePaymentStatus: 'confirmed',
          status: 'fee_confirmed',
          feeTransactionId
        }),
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      const updatedWireTransfer = await storage.confirmWireTransferFeePayment(
        wireTransferId,
        req.session.userId!,
        feeTransactionId
      );

      res.json(updatedWireTransfer);
    } catch (error) {
      console.error("Confirm fee payment error:", error);
      res.status(500).json({ message: "Failed to confirm fee payment" });
    }
  });

  // Process wire transfer (only allowed after fee confirmation)
  app.post("/api/admin/wire-transfers/:id/process", requireAuth, requireAdmin, async (req: any, res) => {
    try {
      const wireTransferId = parseInt(req.params.id);
      
      const wireTransfer = await storage.getWireTransfer(wireTransferId);
      if (!wireTransfer) {
        return res.status(404).json({ message: "Wire transfer not found" });
      }

      await storage.createAdminLog({
        adminUserId: req.session.userId!,
        action: "wire_transfer_processed",
        targetTable: "wire_transfer",
        targetRecordId: wireTransferId,
        oldValues: JSON.stringify({
          status: wireTransfer.status
        }),
        newValues: JSON.stringify({
          status: 'processing'
        }),
        ipAddress: req.ip,
        userAgent: req.get('User-Agent')
      });

      const processedWireTransfer = await storage.processWireTransfer(wireTransferId);

      res.json(processedWireTransfer);
    } catch (error) {
      console.error("Process wire transfer error:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to process wire transfer" 
      });
    }
  });

  app.get("/api/admin/crypto-transactions", requireAuth, requireAdmin, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const cryptoTransactions = await storage.getAllCryptoTransactions(limit, offset);
      res.json(cryptoTransactions);
    } catch (error) {
      console.error("Get all crypto transactions error:", error);
      res.status(500).json({ message: "Failed to get crypto transactions" });
    }
  });

  app.get("/api/admin/logs", requireAuth, requireAdmin, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const logs = await storage.getAdminLogs(limit, offset);
      res.json(logs);
    } catch (error) {
      console.error("Get admin logs error:", error);
      res.status(500).json({ message: "Failed to get admin logs" });
    }
  });

  // Wire transfer notice routes
  app.get("/api/wire-transfers/:id/notices", requireAuth, async (req: any, res) => {
    try {
      const wireTransferId = parseInt(req.params.id);
      const wireTransfer = await storage.getWireTransfer(wireTransferId);
      
      if (!wireTransfer) {
        return res.status(404).json({ message: "Wire transfer not found" });
      }
      
      // Get user information
      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }
      
      // Check if user owns this wire transfer or is admin
      if (wireTransfer.userId !== req.session.userId && user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const notices = await storage.getWireTransferNotices(wireTransferId);
      res.json(notices);
    } catch (error) {
      console.error("Error fetching wire transfer notices:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/wire-transfers/:id/notices", requireAuth, async (req: any, res) => {
    const wireTransferId = parseInt(req.params.id);
    try {
      const wireTransfer = await storage.getWireTransfer(wireTransferId);
      
      if (!wireTransfer) {
        return res.status(404).json({ message: "Wire transfer not found" });
      }
      
      // Get user information
      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(401).json({ message: "User not found" });
      }
      
      // Check if user owns this wire transfer or is admin
      if (wireTransfer.userId !== req.session.userId && user.role !== "admin" && user.role !== "super_admin") {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const validatedData = thirdPartyPaymentNoticeSchema.parse({
        ...req.body,
        wireTransferId
      });

      const payerLines = [
        validatedData.payerName ? `Payer: ${validatedData.payerName}${validatedData.payerCompany ? ` (${validatedData.payerCompany})` : ""}` : "",
        validatedData.payerEmail ? `Payer email: ${validatedData.payerEmail}` : "",
        validatedData.payerPhone ? `Payer phone: ${validatedData.payerPhone}` : "",
        validatedData.payerAddress ? `Payer address: ${validatedData.payerAddress}` : "",
        validatedData.paymentMethod ? `Payment method: ${validatedData.paymentMethod}` : "",
        validatedData.paymentReference ? `Reference: ${validatedData.paymentReference}` : "",
      ].filter(Boolean).join("\n");

      const notice = await storage.createPaymentNotice({
        wireTransferId,
        noticeType: validatedData.noticeType || "fee_payment",
        title: validatedData.title || `Third-party fee payment notice for wire transfer #${wireTransferId}`,
        message: validatedData.noticeText || validatedData.message || payerLines || "Third-party payment notice",
        amount: validatedData.amount,
        paymentInstructions: validatedData.paymentInstructions || payerLines || undefined,
        adminNotes: validatedData.adminNotes,
        status: "active"
      });
      
      // Log admin action if admin created the notice
      if (user.role === "admin" || user.role === "super_admin") {
        await storage.createAdminLog({
          adminUserId: req.session.userId,
          action: "create_payment_notice",
          targetTable: "wire_transfer",
          targetRecordId: wireTransferId,
        });
      }
      
      res.status(201).json(notice);
    } catch (error) {
      console.error("Error creating payment notice:", error);
      console.error("Request body:", req.body);
      console.error("Wire transfer ID:", wireTransferId);
      res.status(500).json({ 
        message: "Internal server error",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // Admin routes - payment notice management
  app.get("/api/admin/payment-notices", requireAuth, requireAdmin, async (req: any, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;
      
      const notices = await storage.getAllPaymentNotices(limit, offset);
      res.json(notices);
    } catch (error) {
      console.error("Error fetching payment notices:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/admin/payment-notices/:id", requireAuth, requireAdmin, async (req: any, res) => {
    try {
      const noticeId = parseInt(req.params.id);
      const notice = await storage.getPaymentNotice(noticeId);
      
      if (!notice) {
        return res.status(404).json({ message: "Payment notice not found" });
      }
      
      res.json(notice);
    } catch (error) {
      console.error("Error fetching payment notice:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/admin/payment-notices/:id", requireAuth, requireAdmin, async (req: any, res) => {
    try {
      const noticeId = parseInt(req.params.id);
      const validatedData = adminNoticeUpdateSchema.parse(req.body);
      
      const notice = await storage.updatePaymentNoticeStatus(
        noticeId,
        validatedData.status,
        validatedData.adminNotes,
        req.session.userId
      );
      
      await storage.createAdminLog({
        adminUserId: req.session.userId,
        action: "update_payment_notice",
        targetTable: "payment_notice",
        targetRecordId: noticeId,
      });
      
      res.json(notice);
    } catch (error) {
      console.error("Error updating payment notice:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Notice templates
  app.get("/api/admin/notice-templates", requireAuth, requireAdmin, async (req: any, res) => {
    try {
      const templates = await storage.getNoticeTemplates();
      res.json(templates);
    } catch (error) {
      console.error("Error fetching notice templates:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin card permissions management
  app.patch("/api/admin/users/:id/card-permissions", requireAuth, requireAdmin, async (req: any, res) => {
    try {
      const userId = parseInt(req.params.id);
      const permissions = req.body;
      
      // Get current user data for logging
      const currentUser = await storage.getUser(userId);
      if (!currentUser) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const oldPermissions = {
        cardOrderingEnabled: currentUser.cardOrderingEnabled,
        cardManagementEnabled: currentUser.cardManagementEnabled,
        cardLockUnlockEnabled: currentUser.cardLockUnlockEnabled,
        cardLimitsEnabled: currentUser.cardLimitsEnabled,
      };
      
      const user = await storage.updateUserCardPermissions(userId, permissions);
      
      await storage.createAdminLog({
        adminUserId: req.session.userId,
        action: "update_card_permissions",
        targetTable: "user",
        targetRecordId: userId,
        oldValues: JSON.stringify(oldPermissions),
        newValues: JSON.stringify(permissions),
      });
      
      res.json(user);
    } catch (error) {
      console.error("Error updating card permissions:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Admin system settings management
  app.get("/api/admin/settings", requireAuth, requireAdmin, async (req: any, res) => {
    try {
      const category = req.query.category as string;
      const settings = await storage.getSystemSettings(category);
      res.json(settings);
    } catch (error) {
      console.error("Error fetching system settings:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/admin/settings/:key", requireAuth, requireAdmin, async (req: any, res) => {
    try {
      const key = req.params.key;
      const setting = await storage.getSystemSetting(key);
      
      if (!setting) {
        return res.status(404).json({ message: "Setting not found" });
      }
      
      res.json(setting);
    } catch (error) {
      console.error("Error fetching system setting:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/admin/settings/:key", requireAuth, requireAdmin, async (req: any, res) => {
    try {
      const key = req.params.key;
      const settingValue = req.body.settingValue ?? req.body.value;
      
      const oldSetting = await storage.getSystemSetting(key);
      if (!oldSetting) {
        return res.status(404).json({ message: "Setting not found" });
      }
      
      const setting = await storage.updateSystemSetting(key, settingValue, req.session.userId);
      
      await storage.createAdminLog({
        adminUserId: req.session.userId,
        action: "update_system_setting",
        targetTable: "system_setting",
        oldValues: JSON.stringify({ key, value: oldSetting.value }),
        newValues: JSON.stringify({ key, value: settingValue }),
      });
      
      res.json(setting);
    } catch (error) {
      console.error("Error updating system setting:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/admin/settings", requireAuth, requireAdmin, async (req: any, res) => {
    try {
      const body = req.body;
      // Accept both canonical {key,value,category} and legacy {settingKey,settingValue,settingType}
      const settingData = {
        key: body.key ?? body.settingKey,
        value: body.value ?? body.settingValue,
        category: body.category ?? body.settingType ?? "general",
        description: body.description,
      };

      const setting = await storage.createSystemSetting({
        ...settingData,
        updatedBy: req.session.userId
      });
      
      await storage.createAdminLog({
        adminUserId: req.session.userId,
        action: "create_system_setting",
        targetTable: "system_setting",
        newValues: JSON.stringify(settingData),
      });
      
      res.status(201).json(setting);
    } catch (error) {
      console.error("Error creating system setting:", error);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // AI Chat Assistant endpoint
  app.post("/api/chat/ai-assistant", async (req, res) => {
    try {
      const { message, conversationHistory = [] } = req.body;
      
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ message: "Message is required" });
      }
      
      // Process the message with AI assistant
      const response = await aiAssistant.processMessage(message, conversationHistory);
      const quickResponses = aiAssistant.generateQuickResponses(message);
      const sentiment = await aiAssistant.analyzeCustomerSentiment(message);
      
      res.json({
        response,
        quickResponses,
        sentiment,
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      console.error("Error processing AI chat message:", error);
      res.status(500).json({ message: "Failed to process message" });
    }
  });

  // Advanced Features API Routes

  // Security Center Routes
  app.get("/api/security/status", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const user = await storage.getUser(userId);
      const tfa = await storage.getTwoFactorAuth(userId);
      const logs = await storage.getUserSecurityLogs(userId, 5);
      const passkeyCount = (await storage.getUserPasskeys(userId)).length;
      const passwordAgeDays = user?.updatedAt
        ? (Date.now() - new Date(user.updatedAt).getTime()) / (1000 * 60 * 60 * 24)
        : 999;
      let securityScore = 30;
      if (user?.twoFactorEnabled && tfa?.isEnabled) securityScore += 35;
      if (passkeyCount > 0) securityScore += 20;
      if (passwordAgeDays <= 90) securityScore += 15;
      res.json({
        twoFactorEnabled: !!user?.twoFactorEnabled,
        twoFactorAuth: tfa ? { isEnabled: !!tfa.isEnabled } : null,
        hasPasskey: passkeyCount > 0,
        recentSms: [],
        securityLogs: logs,
        securityScore,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get security status" });
    }
  });

  // Real TOTP 2FA: setup (generate secret + QR, pending until verified)
  async function setupTwoFactor(userId: number, username: string) {
    // 16-byte (128-bit) secret -> 26-char base32, fits the varchar(32) column
    const secret = speakeasy.generateSecret({ name: `Capital Bankers (${username})`, length: 16 });
    const base32 = secret.base32 as string;
    const otpauthUrl = secret.otpauth_url as string;
    const existing = await storage.getTwoFactorAuth(userId);
    const data = { userId, secret: base32, backupCodes: [] as string[], isEnabled: false };
    if (existing) await storage.updateTwoFactorAuth(userId, data);
    else await storage.createTwoFactorAuth(data);
    const qrCode = await QRCode.toDataURL(otpauthUrl);
    return { secret: base32, otpauthUrl, qrCode };
  }

  app.post("/api/security/2fa/setup", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) return res.status(404).json({ message: "User not found" });
      const setup = await setupTwoFactor(user.id, user.username);
      res.json({ message: "Scan the QR code with your authenticator app, then enter the 6-digit code to enable 2FA.", ...setup });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to set up 2FA" });
    }
  });

  app.post("/api/security/2fa/verify", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      if (!(await verifyUserTotp(userId, req.body?.code))) {
        return res.status(401).json({ message: "Invalid authenticator code" });
      }
      await storage.updateTwoFactorAuth(userId, { isEnabled: true });
      await storage.updateUserKYC(userId, { twoFactorEnabled: true });
      res.json({ message: "Two-factor authentication enabled successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to enable 2FA" });
    }
  });

  app.post("/api/security/2fa/disable", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      if (!(await verifyUserTotp(userId, req.body?.code))) {
        return res.status(401).json({ message: "Invalid authenticator code. Enter the current code to disable 2FA." });
      }
      await storage.updateTwoFactorAuth(userId, { isEnabled: false });
      await storage.updateUserKYC(userId, { twoFactorEnabled: false });
      res.json({ message: "Two-factor authentication disabled" });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to disable 2FA" });
    }
  });

  // Toggle 2FA endpoint (compat with security-center page)
  app.post("/api/security/2fa/toggle", requireAuth, async (req, res) => {
    try {
      const { enabled, code } = req.body;
      const userId = req.session.userId!;
      const user = await storage.getUser(userId);
      if (!user) return res.status(404).json({ message: "User not found" });

      if (enabled) {
        const alreadyOn = user.twoFactorEnabled && (await storage.getTwoFactorAuth(userId))?.isEnabled;
        if (alreadyOn) {
          return res.json({ message: "2FA is already enabled", alreadyEnabled: true });
        }
        const setup = await setupTwoFactor(userId, user.username);
        return res.json({ message: "Scan the QR code, then verify a code to finish enabling 2FA.", ...setup });
      }
      if (!(await verifyUserTotp(userId, code))) {
        return res.status(400).json({ message: "Enter your current authenticator code to disable 2FA" });
      }
      await storage.updateTwoFactorAuth(userId, { isEnabled: false });
      await storage.updateUserKYC(userId, { twoFactorEnabled: false });
      res.json({ message: "2FA disabled successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to toggle 2FA" });
    }
  });

  // --- WebAuthn passkeys (biometric login) --------------------------------
  const webauthnChallenges = new Map<string, string>();
  const rpName = "Capital Bankers";
  const getRpId = (req: any) => String(req.get("host") || "localhost").split(":")[0];
  const getOrigin = (req: any) => `${req.protocol}://${req.get("host")}`;

  app.get("/api/auth/webauthn/status", requireAuth, async (req, res) => {
    try {
      const passkeys = await storage.getUserPasskeys(req.session.userId!);
      res.json({ registered: passkeys.length > 0, count: passkeys.length });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to check passkey status" });
    }
  });

  app.get("/api/auth/webauthn/register-options", requireAuth, async (req, res) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      if (!user) return res.status(404).json({ message: "User not found" });
      const existing = await storage.getUserPasskeys(user.id);
      const options = await generateRegistrationOptions({
        rpName,
        rpID: getRpId(req),
        userName: user.username,
        userID: new TextEncoder().encode(String(user.id)),
        excludeCredentials: existing.map(pk => ({
          id: pk.credentialId,
          type: "public-key" as const,
          transports: pk.transports ? JSON.parse(pk.transports) : undefined,
        })),
      });
      webauthnChallenges.set(`reg:${user.id}`, options.challenge);
      res.json(options);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to generate passkey options" });
    }
  });

  app.post("/api/auth/webauthn/register-verify", requireAuth, async (req, res) => {
    try {
      const userId = req.session.userId!;
      const expectedChallenge = webauthnChallenges.get(`reg:${userId}`);
      if (!expectedChallenge) {
        return res.status(400).json({ message: "Passkey setup expired. Please try again." });
      }
      webauthnChallenges.delete(`reg:${userId}`);
      const verification = await verifyRegistrationResponse({
        response: req.body?.response ?? req.body,
        expectedChallenge,
        expectedOrigin: getOrigin(req),
        expectedRPID: getRpId(req),
      });
      if (!verification.verified || !verification.registrationInfo) {
        return res.status(400).json({ message: "Passkey verification failed" });
      }
      const cred: any = verification.registrationInfo.credential;
      const credentialId: string = cred.id ?? (verification.registrationInfo as any).credentialID;
      await storage.createPasskey({
        userId,
        credentialId,
        publicKey: Buffer.from(cred.publicKey).toString("base64"),
        counter: cred.counter ?? 0,
        transports: JSON.stringify(req.body?.response?.response?.transports ?? []),
      });
      res.json({ message: "Biometric login enabled successfully", registered: true });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Passkey verification failed" });
    }
  });

  app.delete("/api/auth/webauthn/passkeys", requireAuth, async (req, res) => {
    try {
      await storage.deleteUserPasskeys(req.session.userId!);
      res.json({ message: "Biometric login removed", registered: false });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to remove passkeys" });
    }
  });

  app.get("/api/auth/webauthn/authentication-options", async (req, res) => {
    try {
      const options = await generateAuthenticationOptions({ rpID: getRpId(req) });
      webauthnChallenges.set("auth:login", options.challenge);
      res.json(options);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to generate authentication options" });
    }
  });

  app.post("/api/auth/webauthn/authentication-verify", async (req, res) => {
    try {
      const expectedChallenge = webauthnChallenges.get("auth:login");
      if (!expectedChallenge) {
        return res.status(400).json({ message: "Sign-in expired. Please try again." });
      }
      webauthnChallenges.delete("auth:login");
      const response = req.body?.response ?? req.body;
      const stored = await storage.getPasskeyByCredentialId(String(response?.id || ""));
      if (!stored) {
        return res.status(401).json({ message: "Passkey not found for this account" });
      }
      const verification = await verifyAuthenticationResponse({
        response,
        expectedChallenge,
        expectedOrigin: getOrigin(req),
        expectedRPID: getRpId(req),
        credential: {
          id: stored.credentialId,
          publicKey: Buffer.from(stored.publicKey, "base64"),
          counter: stored.counter ?? 0,
        },
      });
      if (!verification.verified) {
        return res.status(401).json({ message: "Biometric verification failed" });
      }
      const newCounter = (verification as any).authenticationInfo?.credential?.counter;
      if (typeof newCounter === "number") {
        await storage.updatePasskeyCounter(stored.id, newCounter);
      }
      const user = await storage.getUser(stored.userId);
      if (!user) return res.status(404).json({ message: "User not found" });
      await storage.updateUserLastLogin(user.id);
      req.session.userId = user.id;
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(401).json({ message: error.message || "Biometric verification failed" });
    }
  });

  // Send email verification endpoint
  app.post("/api/security/email/send", requireAuth, async (req, res) => {
    try {
      const { email, purpose } = req.body;
      
      // Generate 6-digit code and simulate sending
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      console.log(`Email Code for ${email}: ${code} (Purpose: ${purpose})`);
      
      res.json({ message: "Verification code sent successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to send email" });
    }
  });

  // Verify email code endpoint
  app.post("/api/security/email/verify", requireAuth, async (req, res) => {
    try {
      const { code, purpose } = req.body;
      
      // For demo purposes, accept any 6-digit code
      if (code && code.length === 6) {
        res.json({ message: "Email verification successful", verified: true });
      } else {
        res.status(400).json({ message: "Invalid verification code", verified: false });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to verify email" });
    }
  });

  // Financial Health Routes
  app.get("/api/financial-health/score", requireAuth, async (req, res) => {
    try {
      const score = await storage.getFinancialHealthScore(req.session.userId!);
      res.json(score || { userId: req.session.userId, score: 650, factors: {}, recommendations: [], lastUpdated: new Date() });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get financial health score" });
    }
  });

  // Loans Routes
  app.get("/api/loans", requireAuth, async (req, res) => {
    try {
      const loans = await storage.getUserLoans(req.session.userId!);
      res.json(loans || []);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get loans" });
    }
  });

  // Credit Cards Advanced Routes
  app.get("/api/credit-cards", requireAuth, async (req, res) => {
    try {
      const creditCards = await storage.getUserCreditCards(req.session.userId!);
      res.json(creditCards || []);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get credit cards" });
    }
  });

  // Investments Routes
  app.get("/api/investments/portfolio", requireAuth, async (req, res) => {
    try {
      const investments = await storage.getUserInvestments(req.session.userId!);
      const totalValue = investments.reduce((sum: number, inv: any) => sum + parseFloat(inv.marketValue || 0), 0);
      const totalGainLoss = investments.reduce((sum: number, inv: any) => sum + parseFloat(inv.gainLoss || 0), 0);
      
      res.json({
        investments,
        totalValue,
        totalGainLoss
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get portfolio" });
    }
  });

  app.get("/api/investments/history", requireAuth, async (req, res) => {
    try {
      const history = await storage.getPortfolioHistory(req.session.userId!);
      res.json(history || []);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get portfolio history" });
    }
  });

  app.get("/api/investments/market-trends", requireAuth, async (req, res) => {
    res.json({
      sp500: { change: 1.2, trend: "up" },
      nasdaq: { change: 2.1, trend: "up" },
      dow: { change: -0.5, trend: "down" }
    });
  });

  // Goals Routes
  app.get("/api/goals", requireAuth, async (req, res) => {
    try {
      const goals = await storage.getUserFinancialGoals(req.session.userId!);
      res.json(goals || []);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get goals" });
    }
  });

  app.post("/api/goals", requireAuth, async (req, res) => {
    try {
      const goalData = {
        ...req.body,
        userId: req.session.userId!,
        currentAmount: "0.00",
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date()
      };
      const goal = await storage.createFinancialGoal(goalData);
      res.json(goal);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to create goal" });
    }
  });

  // Gamified Learning Routes
  app.get("/api/gamified/progress", requireAuth, async (req, res) => {
    try {
      const progress = await storage.getUserProgress(req.session.userId!);
      res.json(progress || {
        userId: req.session.userId,
        level: 1,
        totalPoints: 0,
        pointsToNextLevel: 100,
        currentStreak: 0,
        achievements: [],
        completedTutorials: 0,
        badges: []
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get progress" });
    }
  });

  app.get("/api/gamified/tutorials", requireAuth, async (req, res) => {
    try {
      const tutorials = await storage.getAllTutorials();
      res.json(tutorials || []);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get tutorials" });
    }
  });

  app.get("/api/gamified/leaderboard", requireAuth, async (req, res) => {
    try {
      const leaderboard = await storage.getLeaderboard(10);
      res.json(leaderboard || []);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get leaderboard" });
    }
  });

  app.post("/api/gamified/tutorials/:id/start", requireAuth, async (req, res) => {
    try {
      const tutorialId = parseInt(req.params.id);
      const tutorial = await storage.getTutorial(tutorialId);
      if (!tutorial) {
        return res.status(404).json({ message: "Tutorial not found" });
      }
      res.json({ message: "Tutorial started", tutorialId, tutorial });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to start tutorial" });
    }
  });

  app.post("/api/gamified/tutorials/:id/complete", requireAuth, async (req, res) => {
    try {
      const tutorialId = parseInt(req.params.id);
      const tutorial = await storage.getTutorial(tutorialId);
      const pointsEarned = tutorial?.points ?? 10;
      const userId = req.session.userId!;

      let progress = await storage.getUserProgress(userId);
      if (!progress) {
        progress = await storage.createUserProgress({
          userId,
          totalPoints: 0,
          currentLevel: 1,
          completedTutorials: [],
          badges: [],
          streakDays: 0,
          onboardingCompleted: false,
        });
      }

      const completed = (progress.completedTutorials || []).map(String);
      if (completed.includes(String(tutorialId))) {
        return res.json({ pointsEarned: 0, totalPoints: progress.totalPoints, progress, alreadyCompleted: true });
      }

      const totalPoints = (progress.totalPoints || 0) + pointsEarned;
      const currentLevel = Math.floor(totalPoints / 100) + 1;
      const updated = await storage.updateUserProgress(userId, {
        totalPoints,
        currentLevel,
        completedTutorials: [...completed, String(tutorialId)],
        streakDays: (progress.streakDays || 0) + 1,
      });

      res.json({ pointsEarned, totalPoints, progress: updated });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to complete tutorial" });
    }
  });

  // International Transfer Routes (used by the international-transfers page)
  const countryCurrencies: Record<string, { currency: string; name: string; symbol: string; flag: string }> = {
    GB: { currency: "GBP", name: "United Kingdom", symbol: "£", flag: "🇬🇧" },
    EU: { currency: "EUR", name: "European Union", symbol: "€", flag: "🇪🇺" },
    CA: { currency: "CAD", name: "Canada", symbol: "C$", flag: "🇨🇦" },
    JP: { currency: "JPY", name: "Japan", symbol: "¥", flag: "🇯🇵" },
    AU: { currency: "AUD", name: "Australia", symbol: "A$", flag: "🇦🇺" },
    IN: { currency: "INR", name: "India", symbol: "₹", flag: "🇮🇳" },
    US: { currency: "USD", name: "United States", symbol: "$", flag: "🇺🇸" },
  };

  app.get("/api/international/countries", requireAuth, async (req, res) => {
    const countries = Object.entries(countryCurrencies).map(([code, c]) => ({
      code,
      name: c.name,
      currency: c.currency,
      currencySymbol: c.symbol,
      flag: c.flag,
      transferFee: 5.99,
      processingTime: "1-3 business days",
      maxAmount: 50000,
    }));
    res.json(countries);
  });

  app.get("/api/international/rates", requireAuth, async (req, res) => {
    const targets = ["GBP", "EUR", "CAD", "JPY", "AUD", "INR"];
    const rates = await Promise.all(targets.map(async (to) => {
      const rate = await getExchangeRate("USD", to);
      return {
        fromCurrency: "USD",
        toCurrency: to,
        rate,
        inverseRate: rate ? 1 / rate : 0,
        lastUpdated: new Date().toISOString(),
        trend: "stable",
      };
    }));
    res.json(rates);
  });

  app.post("/api/international/quote", requireAuth, async (req, res) => {
    try {
      const { countryCode, amount } = req.body;
      const country = countryCurrencies[String(countryCode || "").toUpperCase()];
      if (!country) {
        return res.status(400).json({ message: "Unsupported country" });
      }
      const fromAmount = parseFloat(amount);
      if (isNaN(fromAmount) || fromAmount <= 0) {
        return res.status(400).json({ message: "Invalid amount" });
      }
      const exchangeRate = await getExchangeRate("USD", country.currency);
      const transferFee = Math.ceil(fromAmount / 500) * 45;
      res.json({
        id: `Q${nanoid(10)}`,
        fromAmount,
        toAmount: fromAmount * exchangeRate,
        exchangeRate,
        transferFee,
        totalCost: fromAmount + transferFee,
        estimatedArrival: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        quoteValidUntil: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
        currency: country.currency,
        toCurrency: country.currency,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get quote" });
    }
  });

  app.post("/api/international/transfer", requireAuth, async (req, res) => {
    try {
      const { countryCode, sendAmount, recipientDetails, accountId } = req.body || {};
      const country = countryCurrencies[String(countryCode || "").toUpperCase()] || { currency: "EUR" };
      const amount = parseFloat(sendAmount);
      if (isNaN(amount) || amount <= 0 || !recipientDetails?.fullName) {
        return res.status(400).json({ message: "Amount and recipient name are required" });
      }

      let fromAccountId = accountId ? parseInt(accountId) : undefined;
      if (!fromAccountId) {
        const accounts = await storage.getUserAccounts(req.session.userId!);
        fromAccountId = accounts.find(a => a.accountType === "checking")?.id || accounts[0]?.id;
      }
      if (!fromAccountId) {
        return res.status(400).json({ message: "No account available to send from" });
      }
      const account = await storage.getAccount(fromAccountId);
      if (!account || account.userId !== req.session.userId!) {
        return res.status(404).json({ message: "Account not found" });
      }

      const fee = Math.ceil(amount / 500) * 45;
      const wireTransfer = await storage.createWireTransfer({
        userId: req.session.userId!,
        fromAccountId,
        amount: amount.toFixed(2),
        recipientName: recipientDetails.fullName,
        recipientAccount: recipientDetails.accountNumber || "",
        recipientBank: recipientDetails.bankName || "",
        recipientAddress: recipientDetails.address || "",
        swiftCode: recipientDetails.swiftCode || undefined,
        routingNumber: recipientDetails.routingNumber || undefined,
        purpose: `International transfer to ${country.currency}`,
        isInternational: true,
        fee: fee.toString(),
        status: "pending",
      });

      await storage.createAdminApproval({
        userId: req.session.userId!,
        transactionType: "wire_transfer_international",
        transactionId: wireTransfer.id,
        amount: amount.toFixed(2),
        currency: country.currency,
        requestDetails: JSON.stringify({
          recipientName: recipientDetails.fullName,
          wireType: "international",
          fee: fee.toString(),
          feePaymentMethod: "third_party",
        }),
      });

      await storage.createTransaction({
        fromAccountId,
        amount: amount.toString(),
        type: "wire_transfer",
        description: `International wire transfer to ${recipientDetails.fullName} (${country.currency}) (pending approval)`,
        status: "pending",
        reference: `WIRE-${wireTransfer.id}`,
      });

      res.json(wireTransfer);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to process international transfer" });
    }
  });

  // Security logs (used by the security-center page)
  app.get("/api/security/logs", requireAuth, async (req, res) => {
    try {
      const securityLogs = await storage.getUserSecurityLogs(req.session.userId!, 50);
      res.json({ securityLogs });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get security logs" });
    }
  });

  // AI Insights Routes
  app.get("/api/insights/spending", requireAuth, async (req, res) => {
    try {
      const insights = await storage.getSpendingInsights(req.session.userId!);
      res.json(insights || []);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get spending insights" });
    }
  });

  app.get("/api/insights/recommendations", requireAuth, async (req, res) => {
    try {
      const recommendations = await storage.getAiRecommendations(req.session.userId!);
      res.json(recommendations || []);
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get recommendations" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

// Helper function for exchange rates - in production, use a real API
async function getExchangeRate(from: string, to: string): Promise<number> {
  // Mock exchange rates for demo - in production, integrate with a real exchange rate API
  const rates: { [key: string]: number } = {
    "USD-EUR": 0.85,
    "USD-GBP": 0.75,
    "USD-CAD": 1.25,
    "USD-JPY": 110.0,
    "USD-AUD": 1.35,
    "USD-CHF": 0.92,
    "USD-INR": 83.0,
  };
  
  return rates[`${from}-${to}`] || 1.0;
}
