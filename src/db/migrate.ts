import "dotenv/config";
import { Pool } from "pg";
import fs from "fs";
import path from "path";

async function runMigrations() {
  const url =
    process.env.DATABASE_URL ??
    "postgresql://commonwealth:commonwealth_dev@localhost:5440/commonwealth";

  const pool = new Pool({ connectionString: url });

  const migrationsDir = path.join(process.cwd(), "src/db/migrations");
  const sqlFiles = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS _migrations (
        id SERIAL PRIMARY KEY,
        filename TEXT NOT NULL UNIQUE,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    for (const file of sqlFiles) {
      const { rows } = await client.query(
        "SELECT 1 FROM _migrations WHERE filename = $1",
        [file]
      );
      if (rows.length > 0) {
        console.log(`  skip (already applied): ${file}`);
        continue;
      }

      console.log(`  applying: ${file}`);
      const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query("INSERT INTO _migrations (filename) VALUES ($1)", [file]);
        await client.query("COMMIT");
        console.log(`  done: ${file}`);
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      }
    }
  } finally {
    client.release();
    await pool.end();
  }

  console.log("All migrations applied.");
}

runMigrations().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
