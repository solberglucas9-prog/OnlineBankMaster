import "dotenv/config";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { pool } from "./db";

// Seed demo + admin users, payment providers, settings and tutorials.
// Idempotent: safe to run multiple times (npm run db:seed).

async function main() {
  // --- Admin user -----------------------------------------------------------
  let admin = await storage.getUserByUsername("admin");
  if (!admin) {
    admin = await storage.createUser({
      username: "admin",
      email: "admin@capitalbankers.example",
      password: await bcrypt.hash("admin123", 10),
      firstName: "Ada",
      lastName: "Admin",
      role: "super_admin",
      status: "active",
      kycStatus: "verified",
    });
    console.log("Created admin user (admin / admin123)");
  } else {
    console.log("Admin user already exists");
  }

  // --- Demo user ------------------------------------------------------------
  let demo = await storage.getUserByUsername("demo");
  if (!demo) {
    demo = await storage.createUser({
      username: "demo",
      email: "demo@capitalbankers.example",
      password: await bcrypt.hash("demo123", 10),
      firstName: "Demo",
      lastName: "User",
      phone: "+1-555-0100",
      role: "user",
      status: "active",
      kycStatus: "verified",
    });
    console.log("Created demo user (demo / demo123)");
  } else {
    console.log("Demo user already exists");
  }

  // --- Demo accounts --------------------------------------------------------
  let accounts = await storage.getUserAccounts(demo.id);
  if (accounts.length === 0) {
    const checking = await storage.createAccount({
      userId: demo.id,
      accountNumber: "CHK1000001",
      accountType: "checking",
      accountName: "Primary Checking",
      balance: "12500.00",
      isActive: true,
    });
    const savings = await storage.createAccount({
      userId: demo.id,
      accountNumber: "SAV1000001",
      accountType: "savings",
      accountName: "Savings Account",
      balance: "5000.00",
      isActive: true,
    });
    accounts = [checking, savings];
    console.log("Created demo accounts");

    await storage.createTransaction({
      fromAccountId: checking.id,
      toAccountId: savings.id,
      amount: "250.00",
      type: "transfer",
      description: "Transfer to savings",
      status: "completed",
      reference: "SEED-TXN-1",
    });
    await storage.createTransaction({
      fromAccountId: checking.id,
      amount: "85.50",
      type: "bill_payment",
      description: "Electric bill - City Power",
      status: "completed",
      reference: "SEED-TXN-2",
    });
    console.log("Created demo transactions");
  }

  // --- Demo payee -----------------------------------------------------------
  const payees = await storage.getUserPayees(demo.id);
  if (payees.length === 0) {
    await storage.createPayee({
      userId: demo.id,
      name: "City Power",
      accountNumber: "CP-88213",
      routingNumber: "021000021",
      bankName: "City Power Utility",
      payeeType: "utility",
      isActive: true,
    });
    console.log("Created demo payee");
  }

  // --- Payment providers ----------------------------------------------------
  const providerSeeds = [
    {
      providerType: "zelle",
      providerName: "Zelle",
      depositEmail: "deposits@capitalbankers.example",
      depositPhone: "+1-555-0199",
    },
    {
      providerType: "paypal",
      providerName: "PayPal",
      depositEmail: "deposits@capitalbankers.example",
      depositPhone: "+1-555-0199",
    },
  ];
  for (const p of providerSeeds) {
    const existing = await storage.getPaymentProviderByType(p.providerType);
    if (!existing) {
      await storage.createPaymentProvider({
        providerName: p.providerName,
        providerType: p.providerType,
        isActive: true,
        minAmount: "10.00",
        maxAmount: "10000.00",
        processingFee: "0.00",
        feeType: "fixed",
        configuration: JSON.stringify({
          depositEmail: p.depositEmail,
          depositPhone: p.depositPhone,
          instructions: `Send your ${p.providerName} payment to ${p.depositEmail}, then submit the amount here for admin approval.`,
        }),
      });
      console.log(`Created ${p.providerName} provider`);
    }
  }

  // --- System settings -------------------------------------------------------
  const settingSeeds = [
    { key: "domestic_wire_fee_per_500", value: "25.00", category: "fees", description: "Domestic wire fee per $500 or fraction thereof (USD)" },
    { key: "international_wire_fee_per_500", value: "45.00", category: "fees", description: "International wire fee per $500 or fraction thereof (USD)" },
    { key: "large_transfer_approval_threshold", value: "5000.00", category: "fees", description: "Transfers at or above this amount require admin approval (USD)" },
    { key: "bill_payment_approval_threshold", value: "2500.00", category: "fees", description: "Bill payments at or above this amount require admin approval (USD)" },
  ];
  for (const s of settingSeeds) {
    const existing = await storage.getSystemSetting(s.key);
    if (!existing) {
      await storage.createSystemSetting({ ...s, updatedBy: admin.id, isEditable: true });
      console.log(`Created setting ${s.key}`);
    }
  }

  // --- Tutorials ---------------------------------------------------------------
  const existingTutorials = await storage.getTutorials();
  if (existingTutorials.length === 0) {
    const tutorials = [
      { title: "Getting Started with Online Banking", description: "Tour of your dashboard, accounts and quick actions.", category: "basics", points: 10, order: 1 },
      { title: "Sending Your First Transfer", description: "Move money between your accounts in a few taps.", category: "transfers", points: 15, order: 2 },
      { title: "Paying Bills Securely", description: "Add payees and schedule bill payments.", category: "bills", points: 15, order: 3 },
      { title: "Understanding Wire Transfers", description: "Domestic vs international wires, fees and approval times.", category: "transfers", points: 20, order: 4 },
      { title: "Keeping Your Account Safe", description: "Enable 2FA, review security logs and spot fraud.", category: "security", points: 20, order: 5 },
    ];
    for (const t of tutorials) {
      await storage.createTutorial({
        title: t.title,
        description: t.description,
        category: t.category,
        difficulty: "beginner",
        points: t.points,
        content: `<h2>${t.title}</h2><p>${t.description}</p><p>Complete this tutorial to earn ${t.points} points.</p>`,
        estimatedMinutes: 3,
        isActive: true,
        order: t.order,
      });
    }
    console.log(`Created ${tutorials.length} tutorials`);
  }

  console.log("Seed complete.");
  await pool.end();
}

main().catch(async (err) => {
  console.error("Seed failed:", err);
  try { await pool.end(); } catch { /* noop */ }
  process.exit(1);
});
