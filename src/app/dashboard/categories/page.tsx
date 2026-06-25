import { getDb } from "@/db";
import { sql } from "drizzle-orm";
import Link from "next/link";

async function getCategories() {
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
  `);
  return result.rows;
}

function fmt(n: string | number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(typeof n === "string" ? parseFloat(n) : n);
}

export default async function CategoriesPage() {
  const categories = await getCategories();
  const grandTotal = categories.reduce((s, c) => s + parseFloat(c.total), 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Link href="/dashboard" className="hover:underline">
          Overview
        </Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">Categories</span>
      </div>

      <h1 className="text-2xl font-bold text-gray-900">Spending by Category</h1>
      <p className="text-sm text-gray-500">6-month total: {fmt(grandTotal)}</p>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Category</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Transactions</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Total</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Share</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {categories.map((cat) => {
              const pct = grandTotal > 0 ? (parseFloat(cat.total) / grandTotal) * 100 : 0;
              return (
                <tr key={cat.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-gray-900">{cat.name}</td>
                  <td className="px-4 py-3 text-right text-gray-500">{cat.transaction_count}</td>
                  <td className="px-4 py-3 text-right text-gray-900">{fmt(cat.total)}</td>
                  <td className="px-4 py-3 text-right text-gray-500">{pct.toFixed(1)}%</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/dashboard/categories/${cat.id}/merchants`}
                      className="text-blue-600 hover:underline text-xs"
                    >
                      Drill down
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
