import {
  pgTable,
  uuid,
  text,
  timestamp,
  numeric,
  integer,
  pgEnum,
  date,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// --- Enums ---

export const accountTypeEnum = pgEnum("account_type", [
  "depository",
  "credit",
  "investment",
  "loan",
  "hsa",
  "other",
]);

export const rateTypeEnum = pgEnum("rate_type", ["fixed", "variable"]);

// --- Core Tables ---

export const accounts = pgTable("accounts", {
  id: uuid("id").primaryKey().defaultRandom(),
  institution: text("institution").notNull(),
  name: text("name").notNull(),
  type: accountTypeEnum("type").notNull(),
  currency: text("currency").notNull().default("USD"),
  ingestionStrategy: text("ingestion_strategy").notNull(),
  lastSynced: timestamp("last_synced"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const merchants = pgTable("merchants", {
  id: uuid("id").primaryKey().defaultRandom(),
  canonicalName: text("canonical_name").notNull().unique(),
  aliases: text("aliases").array().default([]),
});

export const categories = pgTable("categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  parentId: uuid("parent_id"),
});

export const transactions = pgTable("transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  accountId: uuid("account_id")
    .notNull()
    .references(() => accounts.id),
  postedDate: date("posted_date").notNull(),
  amount: numeric("amount", { precision: 12, scale: 2 }).notNull(),
  rawDescription: text("raw_description").notNull(),
  merchantId: uuid("merchant_id").references(() => merchants.id),
  categoryId: uuid("category_id").references(() => categories.id),
  sourceStrategy: text("source_strategy").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const lineItems = pgTable("line_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  transactionId: uuid("transaction_id")
    .notNull()
    .references(() => transactions.id),
  name: text("name").notNull(),
  quantity: numeric("quantity", { precision: 10, scale: 3 }).notNull().default("1"),
  unitPrice: numeric("unit_price", { precision: 12, scale: 2 }).notNull(),
  lineTotal: numeric("line_total", { precision: 12, scale: 2 }).notNull(),
});

export const holdings = pgTable("holdings", {
  id: uuid("id").primaryKey().defaultRandom(),
  accountId: uuid("account_id")
    .notNull()
    .references(() => accounts.id),
  symbol: text("symbol").notNull(),
  quantity: numeric("quantity", { precision: 18, scale: 6 }).notNull(),
  costBasis: numeric("cost_basis", { precision: 12, scale: 2 }).notNull(),
  currentValue: numeric("current_value", { precision: 12, scale: 2 }).notNull(),
  asOfDate: date("as_of_date").notNull(),
});

export const liabilities = pgTable("liabilities", {
  id: uuid("id").primaryKey().defaultRandom(),
  accountId: uuid("account_id")
    .notNull()
    .references(() => accounts.id),
  principal: numeric("principal", { precision: 14, scale: 2 }).notNull(),
  rate: numeric("rate", { precision: 8, scale: 4 }).notNull(),
  rateType: rateTypeEnum("rate_type").notNull(),
  minimumPayment: numeric("minimum_payment", { precision: 10, scale: 2 }).notNull(),
  payoffTerms: text("payoff_terms"),
  asOfDate: date("as_of_date").notNull(),
});

// --- Relations ---

export const accountsRelations = relations(accounts, ({ many }) => ({
  transactions: many(transactions),
  holdings: many(holdings),
  liabilities: many(liabilities),
}));

export const transactionsRelations = relations(transactions, ({ one, many }) => ({
  account: one(accounts, { fields: [transactions.accountId], references: [accounts.id] }),
  merchant: one(merchants, { fields: [transactions.merchantId], references: [merchants.id] }),
  category: one(categories, { fields: [transactions.categoryId], references: [categories.id] }),
  lineItems: many(lineItems),
}));

export const lineItemsRelations = relations(lineItems, ({ one }) => ({
  transaction: one(transactions, {
    fields: [lineItems.transactionId],
    references: [transactions.id],
  }),
}));

export const holdingsRelations = relations(holdings, ({ one }) => ({
  account: one(accounts, { fields: [holdings.accountId], references: [accounts.id] }),
}));

export const liabilitiesRelations = relations(liabilities, ({ one }) => ({
  account: one(accounts, { fields: [liabilities.accountId], references: [accounts.id] }),
}));

export const merchantsRelations = relations(merchants, ({ many }) => ({
  transactions: many(transactions),
}));

export const categoriesRelations = relations(categories, ({ many, one }) => ({
  transactions: many(transactions),
  parent: one(categories, { fields: [categories.parentId], references: [categories.id] }),
  children: many(categories),
}));

/*
 * RESERVED FOR LATER PHASES - additive migrations only
 *
 * Phase 2+: macro_series, market_prices, news_items
 * Phase 3+: proposals, advisor_state
 *
 * Never modify existing column names or types in this file.
 * Add new tables via new migration files only.
 */
