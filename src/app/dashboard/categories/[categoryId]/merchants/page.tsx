import { getDb } from "@/db";
import { sql } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";

async function getCategory(id: string) {
  const db = getDb();
  const result = await db.execute<{ id: string; name: string }>(sql`
    SELECT id, name FROM categories WHERE id = ${id}::uuid LIMIT 1
  `);
  return result.rows[0];
}

async function getMerchants(categoryId: string) {
  const db = getDb();
  const result = await db.execute<{
    id: string;
    canonical_name: string;
    total: string;
    transaction_count: string;
  }>(sql`
    SELECT
      m.id,
      m.canonical_name,
      COALESCE(SUM(ABS(t.amount)), 0)::text AS total,
      COUNT(t.id)::text AS transaction_count
    FROM merchants m
    JOIN transactions t ON t.merchant_id = m.id
    WHERE t.category_id = ${categoryId}::uuid
    GROUP BY m.id, m.canonical_name
    ORDER BY SUM(ABS(t.amount)) DESC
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

export default async function MerchantsPage({ params }: { params: { categoryId: string } }) {
  const category = await getCategory(params.categoryId);
  if (!category) notFound();

  const merchants = await getMerchants(params.categoryId);
  const total = merchants.reduce((s, m) => s + parseFloat(m.total), 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm text-gray-500 flex-wrap">
        <Link href="/dashboard" className="hover:underline">
          Overview
        </Link>
        <span>/</span>
        <Link href="/dashboard/categories" className="hover:underline">
          Categories
        </Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">{category.name}</span>
      </div>

      <h1 className="text-2xl font-bold text-gray-900">{category.name} - Merchants</h1>
      <p className="text-sm text-gray-500">6-month total: {fmt(total)}</p>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Merchant</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Transactions</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Total</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {merchants.map((m) => (
              <tr key={m.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-medium text-gray-900">{m.canonical_name}</td>
                <td className="px-4 py-3 text-right text-gray-500">{m.transaction_count}</td>
                <td className="px-4 py-3 text-right text-gray-900">{fmt(m.total)}</td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/dashboard/categories/${params.categoryId}/merchants/${m.id}/transactions`}
                    className="text-blue-600 hover:underline text-xs"
                  >
                    Transactions
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
