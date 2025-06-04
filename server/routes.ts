import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import bcrypt from "bcrypt";
import { 
  loginSchema, 
  transferSchema, 
  billPaymentSchema, 
  profileUpdateSchema, 
  passwordUpdateSchema,
  domesticWireSchema,
  internationalWireSchema,
  insertUserSchema,
  insertPayeeSchema 
} from "@shared/schema";
import { nanoid } from "nanoid";
import { getThirdPartyPaymentProvider } from "./third-party-payment";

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

      // Create default accounts
      await storage.createAccount({
        userId: user.id,
        accountNumber: `CHK${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
        accountType: "checking",
        accountName: "Primary Checking",
        balance: "1000.00",
        isActive: true,
      });

      await storage.createAccount({
        userId: user.id,
        accountNumber: `SAV${Date.now()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`,
        accountType: "savings",
        accountName: "Savings Account",
        balance: "5000.00",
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

      // Process transfer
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
        status: "pending",
        estimatedArrival: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day
      });

      // Update account balance
      await storage.updateAccountBalance(wireData.fromAccountId, finalBalance.toString());

      // Create transaction record
      const transactionAmount = feePaymentMethod === "third_party" ? amount : amount + domesticFee;
      await storage.createTransaction({
        fromAccountId: wireData.fromAccountId,
        amount: transactionAmount.toString(),
        type: "wire_transfer",
        description: `Domestic wire transfer to ${wireData.recipientName}${feePaymentMethod === "third_party" ? " (fee paid by third party)" : ""}`,
        status: "completed",
        reference: `WIRE-${wireTransfer.id}`,
      });

      // Simulate processing - in real app this would be async
      setTimeout(async () => {
        await storage.updateWireTransferStatus(
          wireTransfer.id, 
          "completed", 
          `DW${Date.now().toString().slice(-8)}`
        );
      }, 5000);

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
        status: "pending",
        estimatedArrival: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days
      });

      // Update account balance
      await storage.updateAccountBalance(wireData.fromAccountId, finalBalance.toString());

      // Create transaction record
      const transactionAmount = feePaymentMethod === "third_party" ? amount : amount + internationalFee;
      await storage.createTransaction({
        fromAccountId: wireData.fromAccountId,
        amount: transactionAmount.toString(),
        type: "wire_transfer",
        description: `International wire transfer to ${wireData.recipientName} (${wireData.currency})${feePaymentMethod === "third_party" ? " (fee paid by third party)" : ""}`,
        status: "completed",
        reference: `WIRE-${wireTransfer.id}`,
      });

      // Simulate processing - in real app this would be async
      setTimeout(async () => {
        await storage.updateWireTransferStatus(
          wireTransfer.id, 
          "completed", 
          `IW${Date.now().toString().slice(-8)}`
        );
      }, 10000);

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
