/**
 * FillerConnector - the only active connector in Phase 1.
 * Loads pre-seeded data from the database and returns it as canonical records.
 * This exercises the full normalization path without any external calls.
 */

import type { ConnectorInterface, CanonicalRecords } from "./types";

export class FillerConnector implements ConnectorInterface {
  readonly name = "filler";

  async fetch(): Promise<CanonicalRecords> {
    const { getDb } = await import("@/db");
    const { normalize } = await import("@/normalization");

    const db = getDb();

    const accounts = await db.query.accounts.findMany();
    const transactions = await db.query.transactions.findMany({
      with: { merchant: true, category: true, lineItems: true },
    });
    const holdings = await db.query.holdings.findMany();
    const liabilities = await db.query.liabilities.findMany();

    const raw = { accounts, transactions, holdings, liabilities };
    return normalize(raw);
  }
}
