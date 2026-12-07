import { Pool } from "pg";
import { config } from "../../config";
import { logger } from "../../config/logger";

export const pool = new Pool({
  connectionString: config.databaseURL,
  max: 20,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

pool.on("error", (err) => {
  logger.error({ err }, "Unexpected PostgreSQL pool error");
});