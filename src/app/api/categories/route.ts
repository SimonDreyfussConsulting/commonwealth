import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { sql } from "drizzle-orm";

export async function GET() {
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

  return NextResponse.json(result.rows);
}
