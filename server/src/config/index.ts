import dotenv from "dotenv";

dotenv.config();

const _config = {
  port: Number(process.env.PORT) || 3000,
  databaseURL: process.env.DATABASE_URL,
  env: process.env.NODE_ENV || "development",
  apiPrefix: process.env.API_PREFIX || "/api",
  logLevel: process.env.LOG_LEVEL,
};

export const config = Object.freeze(_config);
