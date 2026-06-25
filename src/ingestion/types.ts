/**
 * Connector interface contract.
 * Every connector implements ConnectorInterface and returns CanonicalRecords only.
 * No connector leaks its raw vendor shape past the normalization layer.
 */

export interface CanonicalAccount {
  externalId: string;
  institution: string;
  name: string;
  type: "depository" | "credit" | "investment" | "loan" | "hsa" | "other";
  currency: string;
  ingestionStrategy: string;
}

export interface CanonicalTransaction {
  externalId: string;
  accountExternalId: string;
  postedDate: string;
  amount: number;
  rawDescription: string;
  merchantName?: string;
  categoryName?: string;
}

export interface CanonicalLineItem {
  transactionExternalId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CanonicalHolding {
  accountExternalId: string;
  symbol: string;
  quantity: number;
  costBasis: number;
  currentValue: number;
  asOfDate: string;
}

export interface CanonicalLiability {
  accountExternalId: string;
  principal: number;
  rate: number;
  rateType: "fixed" | "variable";
  minimumPayment: number;
  payoffTerms?: string;
  asOfDate: string;
}

export interface CanonicalRecords {
  accounts: CanonicalAccount[];
  transactions: CanonicalTransaction[];
  lineItems: CanonicalLineItem[];
  holdings: CanonicalHolding[];
  liabilities: CanonicalLiability[];
}

export interface ConnectorInterface {
  readonly name: string;
  fetch(): Promise<CanonicalRecords>;
}
