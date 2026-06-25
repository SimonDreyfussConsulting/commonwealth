/**
 * Normalization layer.
 * Maps connector raw output (already in db shape for filler mode)
 * into canonical ledger records.
 *
 * In live mode, each connector's raw vendor shape maps here before
 * anything touches the database.
 */

import type { CanonicalRecords } from "@/ingestion/types";

interface DbAccount {
  id: string;
  institution: string;
  name: string;
  type: "depository" | "credit" | "investment" | "loan" | "hsa" | "other";
  currency: string;
  ingestionStrategy: string;
  lastSynced: Date | null;
  createdAt: Date;
}

interface DbMerchant {
  id: string;
  canonicalName: string;
}

interface DbCategory {
  id: string;
  name: string;
}

interface DbLineItem {
  id: string;
  transactionId: string;
  name: string;
  quantity: string;
  unitPrice: string;
  lineTotal: string;
}

interface DbTransaction {
  id: string;
  accountId: string;
  postedDate: string;
  amount: string;
  rawDescription: string;
  merchantId: string | null;
  categoryId: string | null;
  sourceStrategy: string;
  merchant: DbMerchant | null;
  category: DbCategory | null;
  lineItems: DbLineItem[];
}

interface DbHolding {
  id: string;
  accountId: string;
  symbol: string;
  quantity: string;
  costBasis: string;
  currentValue: string;
  asOfDate: string;
}

interface DbLiability {
  id: string;
  accountId: string;
  principal: string;
  rate: string;
  rateType: "fixed" | "variable";
  minimumPayment: string;
  payoffTerms: string | null;
  asOfDate: string;
}

interface FillerRaw {
  accounts: DbAccount[];
  transactions: DbTransaction[];
  holdings: DbHolding[];
  liabilities: DbLiability[];
}

export function normalize(raw: FillerRaw): CanonicalRecords {
  const accounts = raw.accounts.map((a) => ({
    externalId: a.id,
    institution: a.institution,
    name: a.name,
    type: a.type,
    currency: a.currency,
    ingestionStrategy: a.ingestionStrategy,
  }));

  const transactions = raw.transactions.map((t) => ({
    externalId: t.id,
    accountExternalId: t.accountId,
    postedDate: t.postedDate,
    amount: parseFloat(t.amount),
    rawDescription: t.rawDescription,
    merchantName: t.merchant?.canonicalName,
    categoryName: t.category?.name,
  }));

  const lineItems = raw.transactions.flatMap((t) =>
    t.lineItems.map((li) => ({
      transactionExternalId: t.id,
      name: li.name,
      quantity: parseFloat(li.quantity),
      unitPrice: parseFloat(li.unitPrice),
      lineTotal: parseFloat(li.lineTotal),
    }))
  );

  const holdings = raw.holdings.map((h) => ({
    accountExternalId: h.accountId,
    symbol: h.symbol,
    quantity: parseFloat(h.quantity),
    costBasis: parseFloat(h.costBasis),
    currentValue: parseFloat(h.currentValue),
    asOfDate: h.asOfDate,
  }));

  const liabilities = raw.liabilities.map((l) => ({
    accountExternalId: l.accountId,
    principal: parseFloat(l.principal),
    rate: parseFloat(l.rate),
    rateType: l.rateType,
    minimumPayment: parseFloat(l.minimumPayment),
    payoffTerms: l.payoffTerms ?? undefined,
    asOfDate: l.asOfDate,
  }));

  return { accounts, transactions, lineItems, holdings, liabilities };
}
