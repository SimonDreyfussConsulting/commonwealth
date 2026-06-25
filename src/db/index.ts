import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

let _pool: Pool | null = null;

function getPool(): Pool {
  if (!_pool) {
    const url =
      process.env.DATABASE_URL ??
      "postgresql://commonwealth:commonwealth_dev@localhost:5432/commonwealth";
    _pool = new Pool({ connectionString: url });
  }
  return _pool;
}

export function getDb() {
  return drizzle(getPool(), { schema });
}

export type Db = ReturnType<typeof getDb>;
