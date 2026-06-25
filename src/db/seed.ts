/**
 * Seed script for Commonwealth filler data.
 * Household: Simon and Laurie. Six months of realistic fake transactions.
 * Run: npm run db:seed
 */
import "dotenv/config";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL ?? "postgresql://commonwealth:commonwealth_dev@localhost:5440/commonwealth",
});

const db = drizzle(pool, { schema });

// --- Helpers ---

function randomBetween(min: number, max: number): number {
  return Math.round((min + Math.random() * (max - min)) * 100) / 100;
}

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split("T")[0];
}

function dateRange(startDaysAgo: number, endDaysAgo: number): string {
  const days = Math.floor(Math.random() * (startDaysAgo - endDaysAgo) + endDaysAgo);
  return daysAgo(days);
}

// --- Seed ---

async function seed() {
  console.log("Clearing existing seed data...");
  await db.delete(schema.lineItems);
  await db.delete(schema.liabilities);
  await db.delete(schema.holdings);
  await db.delete(schema.transactions);
  await db.delete(schema.merchants);
  await db.delete(schema.categories);
  await db.delete(schema.accounts);

  // --- Accounts ---
  console.log("Seeding accounts...");
  const [chaseChecking] = await db
    .insert(schema.accounts)
    .values({
      institution: "Chase",
      name: "Chase Total Checking",
      type: "depository",
      currency: "USD",
      ingestionStrategy: "plaid",
    })
    .returning();

  const [chaseSavings] = await db
    .insert(schema.accounts)
    .values({
      institution: "Chase",
      name: "Chase Savings",
      type: "depository",
      currency: "USD",
      ingestionStrategy: "plaid",
    })
    .returning();

  const [amexCard] = await db
    .insert(schema.accounts)
    .values({
      institution: "American Express",
      name: "Amex Gold Card",
      type: "credit",
      currency: "USD",
      ingestionStrategy: "plaid",
    })
    .returning();

  const [chaseCard] = await db
    .insert(schema.accounts)
    .values({
      institution: "Chase",
      name: "Chase Sapphire Preferred",
      type: "credit",
      currency: "USD",
      ingestionStrategy: "plaid",
    })
    .returning();

  const [fidelityBrokerage] = await db
    .insert(schema.accounts)
    .values({
      institution: "Fidelity",
      name: "Fidelity Brokerage",
      type: "investment",
      currency: "USD",
      ingestionStrategy: "plaid",
    })
    .returning();

  const [fidelity401k] = await db
    .insert(schema.accounts)
    .values({
      institution: "Fidelity",
      name: "Fidelity 401(k)",
      type: "investment",
      currency: "USD",
      ingestionStrategy: "plaid",
    })
    .returning();

  const [rocketMortgage] = await db
    .insert(schema.accounts)
    .values({
      institution: "Rocket Mortgage",
      name: "Primary Mortgage",
      type: "loan",
      currency: "USD",
      ingestionStrategy: "plaid",
    })
    .returning();

  const [healthEquityHsa] = await db
    .insert(schema.accounts)
    .values({
      institution: "HealthEquity",
      name: "HSA",
      type: "hsa",
      currency: "USD",
      ingestionStrategy: "document",
    })
    .returning();

  // --- Categories ---
  console.log("Seeding categories...");
  const [groceries] = await db
    .insert(schema.categories)
    .values({ name: "Groceries" })
    .returning();
  const [dining] = await db.insert(schema.categories).values({ name: "Dining" }).returning();
  const [daycare] = await db.insert(schema.categories).values({ name: "Daycare" }).returning();
  const [utilities] = await db.insert(schema.categories).values({ name: "Utilities" }).returning();
  const [mortgage] = await db.insert(schema.categories).values({ name: "Mortgage" }).returning();
  const [gas] = await db.insert(schema.categories).values({ name: "Gas" }).returning();
  const [medical] = await db.insert(schema.categories).values({ name: "Medical" }).returning();
  const [subscriptions] = await db
    .insert(schema.categories)
    .values({ name: "Subscriptions" })
    .returning();
  const [transfers] = await db.insert(schema.categories).values({ name: "Transfers" }).returning();
  const [shopping] = await db.insert(schema.categories).values({ name: "Shopping" }).returning();

  // --- Merchants ---
  console.log("Seeding merchants...");
  const [wholefoods] = await db
    .insert(schema.merchants)
    .values({ canonicalName: "Whole Foods Market", aliases: ["WHOLE FOODS", "WFM"] })
    .returning();
  const [trader] = await db
    .insert(schema.merchants)
    .values({ canonicalName: "Trader Joe's", aliases: ["TRADER JOES"] })
    .returning();
  const [instacart] = await db
    .insert(schema.merchants)
    .values({ canonicalName: "Instacart", aliases: ["INSTACART*"] })
    .returning();
  const [amazon] = await db
    .insert(schema.merchants)
    .values({ canonicalName: "Amazon", aliases: ["AMZN", "AMAZON.COM"] })
    .returning();
  const [cheesecake] = await db
    .insert(schema.merchants)
    .values({ canonicalName: "The Cheesecake Factory", aliases: ["CHEESECAKE FACTORY"] })
    .returning();
  const [chipotle] = await db
    .insert(schema.merchants)
    .values({ canonicalName: "Chipotle", aliases: ["CHIPOTLE MEXICAN"] })
    .returning();
  const [starbucks] = await db
    .insert(schema.merchants)
    .values({ canonicalName: "Starbucks", aliases: ["STARBUCKS"] })
    .returning();
  const [procare] = await db
    .insert(schema.merchants)
    .values({ canonicalName: "Procare", aliases: ["PROCARE SOFTWARE"] })
    .returning();
  const [conEdison] = await db
    .insert(schema.merchants)
    .values({ canonicalName: "Con Edison", aliases: ["CONSOLIDATED EDISON"] })
    .returning();
  const [rocketMerchant] = await db
    .insert(schema.merchants)
    .values({ canonicalName: "Rocket Mortgage", aliases: ["ROCKET MORTGAGE"] })
    .returning();
  const [shell] = await db
    .insert(schema.merchants)
    .values({ canonicalName: "Shell", aliases: ["SHELL OIL"] })
    .returning();
  const [netflix] = await db
    .insert(schema.merchants)
    .values({ canonicalName: "Netflix", aliases: ["NETFLIX.COM"] })
    .returning();
  const [spotify] = await db
    .insert(schema.merchants)
    .values({ canonicalName: "Spotify", aliases: ["SPOTIFY"] })
    .returning();
  const [nytimes] = await db
    .insert(schema.merchants)
    .values({ canonicalName: "NY Times", aliases: ["NYTIMES.COM"] })
    .returning();
  const [cvs] = await db
    .insert(schema.merchants)
    .values({ canonicalName: "CVS Pharmacy", aliases: ["CVS/PHARMACY"] })
    .returning();

  // --- Transactions and Line Items ---
  console.log("Seeding transactions (6 months)...");

  // Helper: insert transaction and return id
  async function tx(opts: {
    accountId: string;
    daysAgo: number;
    amount: number;
    description: string;
    merchantId?: string;
    categoryId?: string;
    strategy?: string;
  }) {
    const [row] = await db
      .insert(schema.transactions)
      .values({
        accountId: opts.accountId,
        postedDate: daysAgo(opts.daysAgo),
        amount: opts.amount.toFixed(2),
        rawDescription: opts.description,
        merchantId: opts.merchantId,
        categoryId: opts.categoryId,
        sourceStrategy: opts.strategy ?? "filler",
      })
      .returning();
    return row.id;
  }

  // Grocery transactions with line items (Whole Foods and Trader Joe's via Instacart)
  for (let week = 0; week < 26; week++) {
    const dayOffset = week * 7 + Math.floor(Math.random() * 3);
    const amount = randomBetween(85, 220);
    const isInstacart = week % 3 === 0;
    const txId = await tx({
      accountId: amexCard.id,
      daysAgo: dayOffset,
      amount,
      description: isInstacart ? "INSTACART* WHOLEFDS" : "WHOLE FOODS MARKET",
      merchantId: isInstacart ? instacart.id : wholefoods.id,
      categoryId: groceries.id,
    });

    // Line items for grocery transactions
    const items = [
      { name: "Organic Chicken Breast (2 lb)", qty: 1, price: randomBetween(12, 18) },
      { name: "Baby Spinach 5oz", qty: 2, price: randomBetween(4, 6) },
      { name: "Whole Milk Gallon", qty: 1, price: randomBetween(5, 7) },
      { name: "Sourdough Bread", qty: 1, price: randomBetween(5, 8) },
      { name: "Greek Yogurt 32oz", qty: 1, price: randomBetween(7, 10) },
      { name: "Bananas (bunch)", qty: 1, price: randomBetween(2, 4) },
      { name: "Pasta Sauce 24oz", qty: 2, price: randomBetween(4, 7) },
      { name: "Cheddar Cheese 8oz", qty: 1, price: randomBetween(6, 9) },
    ].slice(0, Math.floor(Math.random() * 3) + 4);

    for (const item of items) {
      await db.insert(schema.lineItems).values({
        transactionId: txId,
        name: item.name,
        quantity: item.qty.toFixed(3),
        unitPrice: item.price.toFixed(2),
        lineTotal: (item.qty * item.price).toFixed(2),
      });
    }

    // Trader Joe's every other week
    if (week % 2 === 0) {
      const tjAmount = randomBetween(40, 100);
      const tjId = await tx({
        accountId: chaseCard.id,
        daysAgo: dayOffset + 2,
        amount: tjAmount,
        description: "TRADER JOES #472",
        merchantId: trader.id,
        categoryId: groceries.id,
      });
      const tjItems = [
        { name: "TJ Mandarin Chicken", qty: 1, price: randomBetween(5, 7) },
        { name: "TJ Cauliflower Rice", qty: 2, price: randomBetween(3, 5) },
        { name: "TJ Everything Bagels", qty: 1, price: randomBetween(3, 5) },
        { name: "TJ Orange Juice 64oz", qty: 1, price: randomBetween(5, 7) },
      ].slice(0, Math.floor(Math.random() * 2) + 2);
      for (const item of tjItems) {
        await db.insert(schema.lineItems).values({
          transactionId: tjId,
          name: item.name,
          quantity: item.qty.toFixed(3),
          unitPrice: item.price.toFixed(2),
          lineTotal: (item.qty * item.price).toFixed(2),
        });
      }
    }
  }

  // Dining
  const diningMerchants = [
    { id: cheesecake.id, name: "THE CHEESECAKE FACTORY", min: 60, max: 120 },
    { id: chipotle.id, name: "CHIPOTLE MEXICAN GRILL", min: 20, max: 45 },
    { id: starbucks.id, name: "STARBUCKS #08142", min: 8, max: 20 },
  ];
  for (let i = 0; i < 40; i++) {
    const m = diningMerchants[i % diningMerchants.length];
    await tx({
      accountId: i % 2 === 0 ? amexCard.id : chaseCard.id,
      daysAgo: Math.floor(Math.random() * 180),
      amount: randomBetween(m.min, m.max),
      description: m.name,
      merchantId: m.id,
      categoryId: dining.id,
    });
  }

  // Daycare (monthly, Procare)
  for (let month = 0; month < 6; month++) {
    await tx({
      accountId: chaseChecking.id,
      daysAgo: month * 30 + 1,
      amount: 1850,
      description: "PROCARE SOFTWARE DAYCARE",
      merchantId: procare.id,
      categoryId: daycare.id,
      strategy: "scraper",
    });
  }

  // Utilities (monthly)
  for (let month = 0; month < 6; month++) {
    await tx({
      accountId: chaseChecking.id,
      daysAgo: month * 30 + 5,
      amount: randomBetween(90, 180),
      description: "CON EDISON PAYMENT",
      merchantId: conEdison.id,
      categoryId: utilities.id,
    });
  }

  // Mortgage (monthly)
  for (let month = 0; month < 6; month++) {
    await tx({
      accountId: chaseChecking.id,
      daysAgo: month * 30 + 3,
      amount: 2847.5,
      description: "ROCKET MORTGAGE PAYMENT",
      merchantId: rocketMerchant.id,
      categoryId: mortgage.id,
    });
  }

  // Gas
  for (let i = 0; i < 24; i++) {
    await tx({
      accountId: chaseCard.id,
      daysAgo: Math.floor(Math.random() * 180),
      amount: randomBetween(45, 85),
      description: "SHELL OIL STATION",
      merchantId: shell.id,
      categoryId: gas.id,
    });
  }

  // Medical (CVS)
  for (let i = 0; i < 12; i++) {
    await tx({
      accountId: amexCard.id,
      daysAgo: Math.floor(Math.random() * 180),
      amount: randomBetween(15, 120),
      description: "CVS/PHARMACY #2891",
      merchantId: cvs.id,
      categoryId: medical.id,
    });
  }

  // Subscriptions (monthly)
  const subs = [
    { id: netflix.id, name: "NETFLIX.COM", amount: 22.99 },
    { id: spotify.id, name: "SPOTIFY USA", amount: 16.99 },
    { id: nytimes.id, name: "NYTIMES.COM", amount: 17.0 },
  ];
  for (let month = 0; month < 6; month++) {
    for (const sub of subs) {
      await tx({
        accountId: amexCard.id,
        daysAgo: month * 30 + 10,
        amount: sub.amount,
        description: sub.name,
        merchantId: sub.id,
        categoryId: subscriptions.id,
      });
    }
  }

  // Amazon shopping
  for (let i = 0; i < 20; i++) {
    await tx({
      accountId: i % 2 === 0 ? amexCard.id : chaseCard.id,
      daysAgo: Math.floor(Math.random() * 180),
      amount: randomBetween(15, 200),
      description: "AMAZON.COM*",
      merchantId: amazon.id,
      categoryId: shopping.id,
    });
  }

  // Internal transfer (checking to savings)
  for (let month = 0; month < 6; month++) {
    await tx({
      accountId: chaseChecking.id,
      daysAgo: month * 30 + 15,
      amount: 500,
      description: "TRANSFER TO SAVINGS",
      categoryId: transfers.id,
    });
  }

  // --- Holdings ---
  console.log("Seeding holdings...");
  const holdingsData = [
    { accountId: fidelityBrokerage.id, symbol: "VTI", qty: "42.5", cost: "8932.50", value: "11205.00" },
    { accountId: fidelityBrokerage.id, symbol: "VXUS", qty: "35.0", cost: "2100.00", value: "2572.50" },
    { accountId: fidelityBrokerage.id, symbol: "BND", qty: "25.0", cost: "2000.00", value: "2062.50" },
    { accountId: fidelityBrokerage.id, symbol: "AAPL", qty: "8.0", cost: "1420.00", value: "1880.00" },
    { accountId: fidelity401k.id, symbol: "FXAIX", qty: "88.3", cost: "42500.00", value: "56200.00" },
    { accountId: fidelity401k.id, symbol: "FSMDX", qty: "50.0", cost: "3200.00", value: "4100.00" },
    { accountId: fidelity401k.id, symbol: "FSIIX", qty: "40.0", cost: "2800.00", value: "3200.00" },
    { accountId: healthEquityHsa.id, symbol: "VFIAX", qty: "5.2", cost: "2340.00", value: "2860.00" },
  ];
  for (const h of holdingsData) {
    await db.insert(schema.holdings).values({
      accountId: h.accountId,
      symbol: h.symbol,
      quantity: h.qty,
      costBasis: h.cost,
      currentValue: h.value,
      asOfDate: daysAgo(1),
    });
  }

  // --- Liabilities ---
  console.log("Seeding liabilities...");
  await db.insert(schema.liabilities).values({
    accountId: rocketMortgage.id,
    principal: "387500.00",
    rate: "6.8750",
    rateType: "fixed",
    minimumPayment: "2847.50",
    payoffTerms: "360 months, 312 remaining",
    asOfDate: daysAgo(1),
  });

  await db.insert(schema.liabilities).values({
    accountId: amexCard.id,
    principal: "2340.18",
    rate: "24.9900",
    rateType: "variable",
    minimumPayment: "35.00",
    payoffTerms: "Revolving",
    asOfDate: daysAgo(1),
  });

  await db.insert(schema.liabilities).values({
    accountId: chaseCard.id,
    principal: "1205.44",
    rate: "21.4900",
    rateType: "variable",
    minimumPayment: "25.00",
    payoffTerms: "Revolving",
    asOfDate: daysAgo(1),
  });

  console.log("Seed complete.");
  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
