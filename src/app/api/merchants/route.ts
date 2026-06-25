import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { getDb } from "@/db";
import { sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const categoryId = searchParams.get("categoryId");

  const db = getDb();

  const result = await db.execute<{
    id: string;
    canonical_name: string;
    total: string;
    transaction_count: string;
    category_id: string;
  }>(sql`
    SELECT
      m.id,
      m.canonical_name,
      COALESCE(SUM(ABS(t.amount)), 0)::text AS total,
      COUNT(t.id)::text AS transaction_count,
      t.category_id
    FROM merchants m
    JOIN transactions t ON t.merchant_id = m.id
    WHERE (${categoryId}::uuid IS NULL OR t.category_id = ${categoryId}::uuid)
    GROUP BY m.id, m.canonical_name, t.category_id
    ORDER BY SUM(ABS(t.amount)) DESC
  `);

  return NextResponse.json(result.rows);
}
