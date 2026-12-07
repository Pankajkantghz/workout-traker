import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { pool } from "../shared/database/pool"
import { logger } from "../config/logger";

const MIGRATIONS_DIR = path.resolve(process.cwd(), "../infra/database/migrations");

const LOCK_ID = 10001;

async function migrate() {
  const client = await pool.connect();

  try {
    // Prevent concurrent migration runners.
    await client.query("SELECT pg_advisory_lock($1::bigint)", [LOCK_ID]);

    // Create migration history table.
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id SERIAL PRIMARY KEY,
        filename TEXT NOT NULL UNIQUE,
        checksum TEXT NOT NULL,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // Read migration files in sequential order.
    const files = (await readdir(MIGRATIONS_DIR)).filter((file) => file.endsWith(".sql")).sort();

    for (const file of files) {
      const sql = await readFile(path.join(MIGRATIONS_DIR, file), "utf8");

      const checksum = createHash("sha256").update(sql).digest("hex");

      // Check whether migration was already applied.
      const existing = await client.query(
        `SELECT checksum
         FROM schema_migrations
         WHERE filename = $1`,
        [file],
      );

      if (existing.rowCount) {
        if (existing.rows[0].checksum !== checksum) {
          throw new Error(`Migration modified: ${file}`);
        }

        logger.info(`Skipping: ${file}`);
        continue;
      }

      // Execute migration atomically.
      await client.query("BEGIN");

      try {
        await client.query(sql);

        await client.query(
          `INSERT INTO schema_migrations
           (filename, checksum)
           VALUES ($1, $2)`,
          [file, checksum],
        );

        await client.query("COMMIT");

        logger.info(`Applied: ${file}`);
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }

    logger.info("All migrations completed successfully");
  } finally {
    // Destroy this dedicated connection, releasing
    // the session-level advisory lock automatically.
    client.release(true);
  }
}

migrate()
  .catch((error) => {
    logger.error({ err: error }, "Migration failed");
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
