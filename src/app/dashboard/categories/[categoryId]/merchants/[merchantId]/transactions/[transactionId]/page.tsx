import { getDb } from "@/db";
import { sql } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";

async function getTransaction(transactionId: string) {
  const db = getDb();
  const result = await db.execute<{
    id: string;
    posted_date: string;
    amount: string;
    raw_description: string;
    merchant_name: string | null;
    category_name: string | null;
    account_name: string;
    institution: string;
  }>(sql`
    SELECT
      t.id,
      t.posted_date,
      t.amount,
      t.raw_description,
      m.canonical_name AS merchant_name,
      c.name AS category_name,
      a.name AS account_name,
      a.institution
    FROM transactions t
    JOIN accounts a ON a.id = t.account_id
    LEFT JOIN merchants m ON m.id = t.merchant_id
    LEFT JOIN categories c ON c.id = t.category_id
    WHERE t.id = ${transactionId}::uuid
    LIMIT 1
  `);
  return result.rows[0];
}

async function getLineItems(transactionId: string) {
  const db = getDb();
  const result = await db.execute<{
    id: string;
    name: string;
    quantity: string;
    unit_price: string;
    line_total: string;
  }>(sql`
    SELECT id, name, quantity, unit_price, line_total
    FROM line_items
    WHERE transaction_id = ${transactionId}::uuid
    ORDER BY line_total DESC
  `);
  return result.rows;
}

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

function fmt(n: string | number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    typeof n === "string" ? parseFloat(n) : n
  );
}

export default async function LineItemsPage({
  params,
}: {
  params: { categoryId: string; merchantId: string; transactionId: string };
}) {
  const [transaction, lineItems, breadcrumb] = await Promise.all([
    getTransaction(params.transactionId),
    getLineItems(params.transactionId),
    getBreadcrumb(params.categoryId, params.merchantId),
  ]);

  if (!transaction) notFound();

  const lineTotal = lineItems.reduce((s, li) => s + parseFloat(li.line_total), 0);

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
        <Link
          href={`/dashboard/categories/${params.categoryId}/merchants/${params.merchantId}/transactions`}
          className="hover:underline"
        >
          {breadcrumb.merchantName}
        </Link>
        <span>/</span>
        <span className="text-gray-900 font-medium">Receipt</span>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-1">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{transaction.raw_description}</h1>
            <p className="text-sm text-gray-500">
              {transaction.institution} - {transaction.account_name}
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900">{fmt(transaction.amount)}</p>
            <p className="text-xs text-gray-400">{transaction.posted_date}</p>
          </div>
        </div>
      </div>

      {lineItems.length > 0 ? (
        <div>
          <h2 className="text-lg font-semibold text-gray-800 mb-3">Grocery Line Items</h2>
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Item</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Qty</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Unit Price</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {lineItems.map((li) => (
                  <tr key={li.id}>
                    <td className="px-4 py-2.5 text-gray-900">{li.name}</td>
                    <td className="px-4 py-2.5 text-right text-gray-500">
                      {parseFloat(li.quantity).toFixed(0)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-gray-500">{fmt(li.unit_price)}</td>
                    <td className="px-4 py-2.5 text-right text-gray-900 font-medium">
                      {fmt(li.line_total)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="border-t border-gray-200 bg-gray-50">
                <tr>
                  <td colSpan={3} className="px-4 py-2.5 text-right font-medium text-gray-700">
                    Itemized total
                  </td>
                  <td className="px-4 py-2.5 text-right font-bold text-gray-900">
                    {fmt(lineTotal)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      ) : (
        <p className="text-sm text-gray-500">No line items for this transaction.</p>
      )}
    </div>
  );
}
