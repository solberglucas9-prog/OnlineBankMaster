import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import { aiAssistant } from "./ai-assistant";
import { 
  loginSchema, 
  transferSchema, 
  billPaymentSchema, 
  profileUpdateSchema, 
  passwordUpdateSchema,
  domesticWireSchema,
  internationalWireSchema,
  cryptoDepositSchema,
  cryptoWithdrawalSchema,
  adminUserUpdateSchema,
  adminTransactionUpdateSchema,
  adminWireTransferUpdateSchema,
  thirdPartyPaymentNoticeSchema,
  adminNoticeUpdateSchema,
  insertUserSchema,
  insertPayeeSchema,
  zelleDepositSchema,
  paypalDepositSchema,
  paymentProviderSchema,
  kycSubmissionSchema
} from "@shared/schema";
import { nanoid } from "nanoid";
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

  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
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

      // Update last login
      await storage.updateUserLastLogin(user.id);
      
      req.session.userId = user.id;
      
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(400).json({ message: error.message || "Login failed" });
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
        dateOfBirth: new Date(dateOfBirth),
        socialSecurityNumber,
        occupation,
        employerName,
        annualIncome,
        identityDocumentType,
        identityDocumentNumber,
        identityDocumentExpiry: new Date(identityDocumentExpiry),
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

      // Check sufficient balance
      const amount = parseFloat(transferData.amount);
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

        res.json(transaction);
      }
    } catch (error: any) {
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
            payeeName: payee.payeeName,
            fromAccountId: billData.fromAccountId,
            fromAccountName: fromAccount.accountName,
            scheduledDate: billData.scheduledDate,
            approvalTier: amount >= 5000 ? "enhanced" : "standard"
          })
        });

        // Create pending bill payment
        const billPayment = await storage.createBillPayment({
          userId: req.session.userId!,
          payeeId: billData.payeeId,
          fromAccountId: billData.fromAccountId,
          amount: billData.amount,
          scheduledDate: new Date(billData.scheduledDate),
          status: "pending_approval",
          reference: `BILL${nanoid(10)}`,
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
          scheduledDate: new Date(billData.scheduledDate),
          status: "scheduled",
          reference: `BILL${nanoid(10)}`,
        });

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
      const wireTransfer = await storage.createWireTransfer({
        userId: req.session.userId,
        fromAccountId: wireData.fromAccountId,
        amount: wireData.amount,
        currency: "USD",
        recipientName: wireData.recipientName,
        recipientAddress: wireData.recipientAddress,
        recipientAccountNumber: wireData.recipientAccountNumber,
        recipientBankName: wireData.recipientBankName,
        recipientBankAddress: wireData.recipientBankAddress,
        routingNumber: wireData.routingNumber,
        wireType: "domestic",
        purpose: wireData.purpose,
        reference: wireData.reference,
        instructions: wireData.instructions,
        wireAmount: wireData.amount,
        fee: domesticFee.toString(),
        feePaymentMethod,
        feePayerId: feePaymentResult?.payerId,
        feeTransactionId: feePaymentResult?.transactionId,
        status: feePaymentMethod === "third_party" ? "pending" : "pending",
        feePaymentStatus: feePaymentMethod === "third_party" ? "pending" : "confirmed",
        estimatedArrival: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day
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
          recipientAccountNumber: wireData.recipientAccountNumber,
          recipientBankName: wireData.recipientBankName,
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
      const exchangeRate = wireData.currency === "USD" ? 1.0 : await getExchangeRate("USD", wireData.currency);
      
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
          `International wire transfer fee for ${wireData.recipientName} (${wireData.currency})`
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
      const wireTransfer = await storage.createWireTransfer({
        userId: req.session.userId,
        fromAccountId: wireData.fromAccountId,
        amount: wireData.amount,
        currency: wireData.currency,
        recipientName: wireData.recipientName,
        recipientAddress: wireData.recipientAddress,
        recipientAccountNumber: wireData.recipientAccountNumber,
        recipientBankName: wireData.recipientBankName,
        recipientBankAddress: wireData.recipientBankAddress,
        swiftCode: wireData.swiftCode,
        iban: wireData.iban,
        wireType: "international",
        purpose: wireData.purpose,
        reference: wireData.reference,
        instructions: wireData.instructions,
        wireAmount: (amount * exchangeRate).toString(),
        fee: internationalFee.toString(),
        feePaymentMethod,
        feePayerId: feePaymentResult?.payerId,
        feeTransactionId: feePaymentResult?.transactionId,
        exchangeRate: exchangeRate.toString(),
        status: feePaymentMethod === "third_party" ? "pending" : "pending",
        feePaymentStatus: feePaymentMethod === "third_party" ? "pending" : "confirmed",
        estimatedArrival: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days
      });

      // Create admin approval request
      const approval = await storage.createAdminApproval({
        userId: req.session.userId,
        transactionType: "wire_transfer_international",
        transactionId: wireTransfer.id,
        amount: wireData.amount,
        currency: wireData.currency,
        requestDetails: JSON.stringify({
          recipientName: wireData.recipientName,
          recipientAccountNumber: wireData.recipientAccountNumber,
          recipientBankName: wireData.recipientBankName,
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
        description: `International wire transfer to ${wireData.recipientName} (${wireData.currency}) (pending approval)`,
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

  app.post("/api/crypto/deposit", requireAuth, async (req, res) => {
    try {
      const depositData = cryptoDepositSchema.parse(req.body);
      
      const currentPrice = await cryptoService.getCurrentPrice(depositData.cryptocurrency);
      const usdAmount = parseFloat(depositData.usdAmount);
      const cryptoAmount = usdAmount / currentPrice;
      
      const account = await storage.getAccount(depositData.bankAccountId);
      if (!account || account.userId !== req.session.userId) {
        return res.status(404).json({ message: "Account not found" });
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

      const transaction = await storage.createCryptoTransaction({
        userId: req.session.userId!,
        walletId: wallet.id,
        bankAccountId: depositData.bankAccountId,
        transactionType: "deposit",
        cryptocurrency: depositData.cryptocurrency,
        cryptoAmount: cryptoAmount.toFixed(8),
        usdAmount: usdAmount.toFixed(2),
        exchangeRate: currentPrice.toFixed(8),
        fromAddress: depositData.walletAddress,
        toAddress: wallet.walletAddress,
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
          walletAddress: wallet.walletAddress,
          fromAddress: depositData.walletAddress
        })
      });

      res.json({
        ...transaction,
        approvalId: approval.id,
        message: "Crypto deposit request submitted for admin approval. You will be notified once approved."
      });
    } catch (error) {
      console.error("Crypto deposit error:", error);
      res.status(500).json({ message: "Failed to process crypto deposit" });
    }
  });

  app.post("/api/crypto/withdraw", requireAuth, async (req, res) => {
    try {
      const withdrawalData = cryptoWithdrawalSchema.parse(req.body);
      
      const currentPrice = await cryptoService.getCurrentPrice(withdrawalData.cryptocurrency);
      const cryptoAmount = parseFloat(withdrawalData.cryptoAmount);
      const usdAmount = cryptoAmount * currentPrice;
      
      const account = await storage.getAccount(withdrawalData.bankAccountId);
      if (!account || account.userId !== req.session.userId) {
        return res.status(404).json({ message: "Account not found" });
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
        bankAccountId: withdrawalData.bankAccountId,
        transactionType: "withdrawal",
        cryptocurrency: withdrawalData.cryptocurrency,
        cryptoAmount: cryptoAmount.toFixed(8),
        usdAmount: usdAmount.toFixed(2),
        exchangeRate: currentPrice.toFixed(8),
        fromAddress: wallet.walletAddress,
        toAddress: withdrawalData.toAddress,
        networkFee: networkFee.toFixed(8),
        notes: withdrawalData.notes,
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
          notes: withdrawalData.notes
        })
      });

      res.json({
        ...transaction,
        approvalId: approval.id,
        message: "Crypto withdrawal request submitted for admin approval. You will be notified once approved."
      });
    } catch (error) {
      console.error("Crypto withdrawal error:", error);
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
  app.get("/api/admin/approvals/pending", requireAdmin, async (req, res) => {
    try {
      const approvals = await storage.getPendingApprovals();
      res.json(approvals);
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
      res.json(approval);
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
      const details = JSON.parse(approval.requestDetails);
      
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
        // For withdrawals, the balance was already deducted, just update status
        await storage.updateCryptoTransactionStatus(approval.transactionId, "completed");
        
        // Credit bank account
        const transaction = await storage.getCryptoTransaction(approval.transactionId);
        if (transaction && transaction.bankAccountId) {
          const account = await storage.getAccount(transaction.bankAccountId);
          if (account) {
            const currentBalance = parseFloat(account.balance);
            const newBalance = currentBalance + parseFloat(details.usdAmount);
            await storage.updateAccountBalance(account.id, newBalance.toFixed(2));
          }
        }
      }
    } catch (error) {
      console.error("Process approved transaction error:", error);
    }
  }

  // Payment Provider Routes
  app.get("/api/payment-providers", requireAuth, async (req, res) => {
    try {
      const providers = await storage.getPaymentProviders(true); // Only active providers
      res.json(providers);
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
      res.json(provider);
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
      if (amount < parseFloat(provider.minDeposit) || amount > parseFloat(provider.maxDeposit)) {
        return res.status(400).json({ 
          message: `Amount must be between $${provider.minDeposit} and $${provider.maxDeposit}` 
        });
      }

      // Create payment transaction with approval requirement
      const transaction = await storage.createPaymentTransaction({
        userId,
        accountId: depositData.accountId,
        providerId: provider.id,
        providerType: 'zelle',
        transactionType: 'deposit',
        amount: depositData.amount,
        processingFee: provider.processingFee,
        senderEmail: depositData.senderEmail,
        senderPhone: depositData.senderPhone,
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
          senderEmail: depositData.senderEmail,
          senderPhone: depositData.senderPhone,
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
      if (amount < parseFloat(provider.minDeposit) || amount > parseFloat(provider.maxDeposit)) {
        return res.status(400).json({ 
          message: `Amount must be between $${provider.minDeposit} and $${provider.maxDeposit}` 
        });
      }

      // Create payment transaction with approval requirement
      const transaction = await storage.createPaymentTransaction({
        userId,
        accountId: depositData.accountId,
        providerId: provider.id,
        providerType: 'paypal',
        transactionType: 'deposit',
        amount: depositData.amount,
        processingFee: provider.processingFee,
        senderEmail: depositData.senderEmail,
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
          senderEmail: depositData.senderEmail,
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
        entityType: "user",
        entityId: userId,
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

      await storage.updateUserRole(userId, updateData.role);
      await storage.updateUserStatus(userId, updateData.status);

      res.json({ message: "User updated successfully" });
    } catch (error) {
      console.error("Update user error:", error);
      res.status(500).json({ message: "Failed to update user" });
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
        entityType: "wire_transfer",
        entityId: wireTransferId,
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
      
      if (wireTransfer.feePaymentStatus === 'confirmed') {
        return res.status(400).json({ message: "Fee payment already confirmed" });
      }

      await storage.createAdminLog({
        adminUserId: req.session.userId!,
        action: "fee_payment_confirmed",
        entityType: "wire_transfer",
        entityId: wireTransferId,
        oldValues: JSON.stringify({
          feePaymentStatus: wireTransfer.feePaymentStatus,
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
        entityType: "wire_transfer",
        entityId: wireTransferId,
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
      
      const validatedData = thirdPartyPaymentNoticeSchema.parse({
        ...req.body,
        wireTransferId
      });
      
      const notice = await storage.createPaymentNotice({
        ...validatedData,
        createdBy: req.session.userId,
        status: "pending"
      });
      
      // Log admin action if admin created the notice
      if (user.role === "admin" || user.role === "super_admin") {
        await storage.createAdminLog({
          adminUserId: req.session.userId,
          action: "create_payment_notice",
          entityType: "wire_transfer",
          entityId: wireTransferId,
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
        entityType: "payment_notice",
        entityId: noticeId,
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
        entityType: "user",
        entityId: userId,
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
      const { settingValue } = req.body;
      
      const oldSetting = await storage.getSystemSetting(key);
      if (!oldSetting) {
        return res.status(404).json({ message: "Setting not found" });
      }
      
      const setting = await storage.updateSystemSetting(key, settingValue, req.session.userId);
      
      await storage.createAdminLog({
        adminUserId: req.session.userId,
        action: "update_system_setting",
        entityType: "system_setting",
        oldValues: JSON.stringify({ key, value: oldSetting.settingValue }),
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
      const settingData = req.body;
      
      const setting = await storage.createSystemSetting({
        ...settingData,
        updatedBy: req.session.userId
      });
      
      await storage.createAdminLog({
        adminUserId: req.session.userId,
        action: "create_system_setting",
        entityType: "system_setting",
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
      // For now, return mock data until storage methods are implemented
      res.json({
        twoFactorEnabled: false,
        twoFactorAuth: null,
        recentSms: [],
        securityLogs: [
          {
            id: 1,
            action: "Login Success",
            timestamp: new Date().toISOString(),
            ipAddress: req.ip,
            userAgent: req.get('User-Agent')
          }
        ],
        securityScore: 75
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to get security status" });
    }
  });

  // Toggle 2FA endpoint
  app.post("/api/security/2fa/toggle", requireAuth, async (req, res) => {
    try {
      const { enabled, code } = req.body;
      const userId = req.session.userId!;
      
      if (enabled) {
        // For now, simulate enabling 2FA
        const secret = require('crypto').randomBytes(16).toString('hex');
        res.json({ 
          message: "2FA enabled successfully", 
          qrCode: `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="white"/><text x="100" y="100" text-anchor="middle">QR Code</text></svg>`).toString('base64')}`
        });
      } else {
        // Simulate disabling 2FA
        res.json({ message: "2FA disabled successfully" });
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message || "Failed to toggle 2FA" });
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
  };
  
  return rates[`${from}-${to}`] || 1.0;
}
