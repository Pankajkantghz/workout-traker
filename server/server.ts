import app from "./src/app";
import { config } from "./src/config";
import { logger } from "./src/config/logger";
import { pool } from "./src/shared/database/pool";

let server: ReturnType<typeof app.listen> | undefined;

const shutdown = async (signal: string) => {
  logger.info({ signal }, "Shutting down server gracefully");

  if (!server) {
    await pool.end();
    process.exit(0);
  }

  server.close(async (err) => {
    if (err) {
      logger.error({ err }, "Error during server shutdown");
      await pool.end();
      process.exit(1);
    }

    await pool.end();
    process.exit(0);
  });
};

const startServer = async (): Promise<void> => {
  try {
    await pool.query("SELECT 1");
    logger.info("PostgreSQL connected successfully");

    server = app.listen(config.port, () => {
      logger.info(`Server running on port ${config.port}`);
    });

    server.on("error", (error) => {
      logger.error({ err: error }, "Server failed to start");
      process.exit(1);
    });
  } catch (error) {
    logger.fatal({ err: error }, "Failed to start server");
    await pool.end();
    process.exit(1);
  }
};

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});
process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

void startServer();
