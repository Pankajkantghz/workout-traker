import { env } from "./env";

const _config = {
  port: env.PORT,
  databaseURL: env.DATABASE_URL,
  env: env.NODE_ENV,
  apiPrefix: env.API_PREFIX,
  logLevel: env.LOG_LEVEL,
};

export const config = Object.freeze(_config);