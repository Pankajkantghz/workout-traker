import { readFile } from "node:fs/promises";
import path from "node:path";
import { pool } from "../shared/database/pool";
import { withTransaction } from "../shared/database/transaction";
import { logger } from "../config/logger";

const seed = async () => {
  const filePath = path.resolve(
    process.cwd(),
    "../infra/database/seeds/exercises.sql"
  );

  const sql = await readFile(filePath, "utf8");

  await withTransaction(async (client) => {
    await client.query(sql);
  });

  logger.info("Exercise seeding completed successfully");
};

seed()
  .catch((error) => {
    logger.error(error, "Database seeding failed");
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });