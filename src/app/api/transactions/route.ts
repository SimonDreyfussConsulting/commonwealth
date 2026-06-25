import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { getDb } from "@/db";
import { sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const merchantId = searchParams.get("merchantId");
  const categoryId = searchParams.get("categoryId");
  const limit = parseInt(searchParams.get("limit") ?? "50", 10);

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
    has_line_items: boolean;
  }>(sql`
    SELECT
      t.id,
      t.posted_date,
      t.amount,
      t.raw_description,
      m.canonical_name AS merchant_name,
      c.name AS category_name,
      a.name AS account_name,
      a.institution,
      EXISTS(SELECT 1 FROM line_items li WHERE li.transaction_id = t.id) AS has_line_items
    FROM transactions t
    JOIN accounts a ON a.id = t.account_id
    LEFT JOIN merchants m ON m.id = t.merchant_id
    LEFT JOIN categories c ON c.id = t.category_id
    WHERE
      (${merchantId}::uuid IS NULL OR t.merchant_id = ${merchantId}::uuid)
      AND (${categoryId}::uuid IS NULL OR t.category_id = ${categoryId}::uuid)
    ORDER BY t.posted_date DESC
    LIMIT ${limit}
  `);

  return NextResponse.json(result.rows);
}
