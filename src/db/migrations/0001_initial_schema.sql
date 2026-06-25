-- Commonwealth - Phase 1 Initial Schema
-- This is the canonical ledger contract.
-- Later phases extend it only by additive migration.
-- Never modify existing column names or types.

CREATE TYPE account_type AS ENUM ('depository', 'credit', 'investment', 'loan', 'hsa', 'other');
CREATE TYPE rate_type AS ENUM ('fixed', 'variable');

CREATE TABLE accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution TEXT NOT NULL,
  name TEXT NOT NULL,
  type account_type NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  ingestion_strategy TEXT NOT NULL,
  last_synced TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE merchants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  canonical_name TEXT NOT NULL UNIQUE,
  aliases TEXT[] DEFAULT '{}'
);

CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  parent_id UUID REFERENCES categories(id)
);

CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL REFERENCES accounts(id),
  posted_date DATE NOT NULL,
  amount NUMERIC(12, 2) NOT NULL,
  raw_description TEXT NOT NULL,
  merchant_id UUID REFERENCES merchants(id),
  category_id UUID REFERENCES categories(id),
  source_strategy TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_transactions_account_id ON transactions(account_id);
CREATE INDEX idx_transactions_posted_date ON transactions(posted_date DESC);
CREATE INDEX idx_transactions_category_id ON transactions(category_id);
CREATE INDEX idx_transactions_merchant_id ON transactions(merchant_id);

CREATE TABLE line_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id UUID NOT NULL REFERENCES transactions(id),
  name TEXT NOT NULL,
  quantity NUMERIC(10, 3) NOT NULL DEFAULT 1,
  unit_price NUMERIC(12, 2) NOT NULL,
  line_total NUMERIC(12, 2) NOT NULL
);

CREATE INDEX idx_line_items_transaction_id ON line_items(transaction_id);

CREATE TABLE holdings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL REFERENCES accounts(id),
  symbol TEXT NOT NULL,
  quantity NUMERIC(18, 6) NOT NULL,
  cost_basis NUMERIC(12, 2) NOT NULL,
  current_value NUMERIC(12, 2) NOT NULL,
  as_of_date DATE NOT NULL
);

CREATE TABLE liabilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID NOT NULL REFERENCES accounts(id),
  principal NUMERIC(14, 2) NOT NULL,
  rate NUMERIC(8, 4) NOT NULL,
  rate_type rate_type NOT NULL,
  minimum_payment NUMERIC(10, 2) NOT NULL,
  payoff_terms TEXT,
  as_of_date DATE NOT NULL
);

-- Reserved for later additive phases:
-- Phase 2+: macro_series, market_prices, news_items
-- Phase 3+: proposals, advisor_state
