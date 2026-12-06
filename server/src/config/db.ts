import { Pool } from "pg";
import { config } from "./index";
import { logger } from "./logger";

if (!config.databaseURL) {
  throw new Error("DATABASE_URL is required to initialize the PostgreSQL pool");
}

export const pool = new Pool({
  connectionString: config.databaseURL,
  max: 20,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

pool.on("error", (err) => {
  logger.error({ err }, "Unexpected PostgreSQL pool error");
});
