import { getDb } from "@/db";
import { sql } from "drizzle-orm";
import Link from "next/link";
import { NetWorthCard } from "@/components/NetWorthCard";
import { CategoryBreakdown } from "@/components/CategoryBreakdown";
import { HoldingsSummary } from "@/components/HoldingsSummary";

async function getNetWorth() {
  const db = getDb();

  const investResult = await db.execute<{ total: string }>(sql`
    SELECT COALESCE(SUM(current_value), 0)::text AS total FROM holdings
  `);

  const liabResult = await db.execute<{ total: string }>(sql`
    SELECT COALESCE(SUM(principal), 0)::text AS total FROM liabilities
  `);

  const investTotal = parseFloat(investResult.rows[0]?.total ?? "0");
  const liabTotal = parseFloat(liabResult.rows[0]?.total ?? "0");

  return {
    investmentAssets: investTotal,
    totalLiabilities: liabTotal,
    netWorth: investTotal - liabTotal,
  };
}

async function getCategorySpend() {
  const db = getDb();
  const result = await db.execute<{
    id: string;
    name: string;
    total: string;
    transaction_count: string;
  }>(sql`
    SELECT
      c.id,
      c.name,
      COALESCE(SUM(ABS(t.amount)), 0)::text AS total,
      COUNT(t.id)::text AS transaction_count
    FROM categories c
    LEFT JOIN transactions t ON t.category_id = c.id
    GROUP BY c.id, c.name
    ORDER BY SUM(ABS(t.amount)) DESC NULLS LAST
    LIMIT 10
  `);
  return result.rows;
}

async function getHoldings() {
  const db = getDb();
  const result = await db.execute<{
    symbol: string;
    current_value: string;
    quantity: string;
    cost_basis: string;
    account_name: string;
  }>(sql`
    SELECT
      h.symbol,
      h.current_value,
      h.quantity,
      h.cost_basis,
      a.name AS account_name
    FROM holdings h
    JOIN accounts a ON a.id = h.account_id
    ORDER BY h.current_value DESC
  `);
  return result.rows;
}

export default async function DashboardPage() {
  const [netWorth, categories, holdings] = await Promise.all([
    getNetWorth(),
    getCategorySpend(),
    getHoldings(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Household Overview</h1>
        <p className="text-sm text-gray-500">Simon and Laurie - all figures from database</p>
      </div>

      <NetWorthCard
        investmentAssets={netWorth.investmentAssets}
        totalLiabilities={netWorth.totalLiabilities}
        netWorth={netWorth.netWorth}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-800">Spending by Category</h2>
            <Link href="/dashboard/categories" className="text-sm text-blue-600 hover:underline">
              View all
            </Link>
          </div>
          <CategoryBreakdown categories={categories} />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-800 mb-3">Investment Holdings</h2>
          <HoldingsSummary holdings={holdings} />
        </div>
      </div>
    </div>
  );
}
