import { getDb } from "@/db";
import { sql } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";

async function getBreadcrumb(categoryId: string, merchantId: string) {
  const db = getDb();
  const catResult = await db.execute<{ name: string }>(sql`
    SELECT name FROM categories WHERE id = ${categoryId}::uuid LIMIT 1
  `);
  const merResult = await db.execute<{ canonical_name: string }>(sql`
    SELECT canonical_name FROM merchants WHERE id = ${merchantId}::uuid LIMIT 1
  `);
  return {
    categoryName: catResult.rows[0]?.name,
    merchantName: merResult.rows[0]?.canonical_name,
  };
}

async function getTransactions(categoryId: string, merchantId: string) {
  const db = getDb();
  const result = await db.execute<{
    id: string;
    posted_date: string;
    amount: string;
    raw_description: string;
    account_name: string;
    institution: string;
    has_line_items: boolean;
  }>(sql`
    SELECT
      t.id,
      t.posted_date,
      t.amount,
      t.raw_description,
      a.name AS account_name,
      a.institution,
      EXISTS(SELECT 1 FROM line_items li WHERE li.transaction_id = t.id) AS has_line_items
    FROM transactions t
    JOIN accounts a ON a.id = t.account_id
    WHERE t.merchant_id = ${merchantId}::uuid
      AND t.category_id = ${categoryId}::uuid
    ORDER BY t.posted_date DESC
  `);
  return result.rows;
}

function fmt(n: string | number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    typeof n === "string" ? parseFloat(n) : n
  );
}

export default async function TransactionsPage({
  params,
}: {
  params: { categoryId: string; merchantId: string };
}) {
  const [breadcrumb, transactions] = await Promise.all([
    getBreadcrumb(params.categoryId, params.merchantId),
    getTransactions(params.categoryId, params.merchantId),
  ]);

  if (!breadcrumb.merchantName) notFound();

  const total = transactions.reduce((s, t) => s + parseFloat(t.amount), 0);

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
        <Link
          href={`/dashboard/categories/${params.categoryId}/merchants`}
          className="hover:underline"
        >
          {breadcrumb.categoryName}
        </Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">{breadcrumb.merchantName}</span>
      </div>

      <h1 className="text-2xl font-bold text-gray-900">
        {breadcrumb.merchantName} - Transactions
      </h1>
      <p className="text-sm text-gray-500">
        {transactions.length} transactions, total: {fmt(total)}
      </p>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Description</th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">Account</th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">Amount</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {transactions.map((t) => (
              <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{t.posted_date}</td>
                <td className="px-4 py-3 text-gray-900">{t.raw_description}</td>
                <td className="px-4 py-3 text-gray-500 text-xs">
                  {t.institution} - {t.account_name}
                </td>
                <td className="px-4 py-3 text-right text-gray-900">{fmt(t.amount)}</td>
                <td className="px-4 py-3 text-right">
                  {t.has_line_items && (
                    <Link
                      href={`/dashboard/categories/${params.categoryId}/merchants/${params.merchantId}/transactions/${t.id}`}
                      className="text-blue-600 hover:underline text-xs"
                    >
                      Line items
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
