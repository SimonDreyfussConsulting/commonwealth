import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { sql } from "drizzle-orm";

export async function GET() {
  const db = getDb();

  const investResult = await db.execute<{ total: string }>(sql`
    SELECT COALESCE(SUM(current_value), 0)::text AS total FROM holdings
  `);

  const liabResult = await db.execute<{ total: string }>(sql`
    SELECT COALESCE(SUM(principal), 0)::text AS total FROM liabilities
  `);

  const accountResult = await db.execute<{
    institution: string;
    name: string;
    type: string;
    balance: string;
  }>(sql`
    SELECT
      a.institution,
      a.name,
      a.type,
      CASE
        WHEN a.type IN ('credit', 'loan') THEN '0'
        ELSE COALESCE(SUM(t.amount), 0)::text
      END AS balance
    FROM accounts a
    LEFT JOIN transactions t ON t.account_id = a.id
    GROUP BY a.id, a.institution, a.name, a.type
    ORDER BY a.type, a.institution
  `);

  const investTotal = parseFloat(investResult.rows[0]?.total ?? "0");
  const liabTotal = parseFloat(liabResult.rows[0]?.total ?? "0");

  return NextResponse.json({
    investmentAssets: investTotal,
    totalLiabilities: liabTotal,
    netWorth: investTotal - liabTotal,
    accounts: accountResult.rows,
  });
}
