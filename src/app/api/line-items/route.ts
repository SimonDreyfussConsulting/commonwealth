import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { getDb } from "@/db";
import { sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const transactionId = searchParams.get("transactionId");

  if (!transactionId) {
    return NextResponse.json({ error: "transactionId is required" }, { status: 400 });
  }

  const db = getDb();

  const result = await db.execute<{
    id: string;
    name: string;
    quantity: string;
    unit_price: string;
    line_total: string;
  }>(sql`
    SELECT
      li.id,
      li.name,
      li.quantity,
      li.unit_price,
      li.line_total
    FROM line_items li
    WHERE li.transaction_id = ${transactionId}::uuid
    ORDER BY li.line_total DESC
  `);

  return NextResponse.json(result.rows);
}
