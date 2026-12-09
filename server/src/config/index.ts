import { env } from "./env";

if (env.NODE_ENV === "test") {
  const database = new URL(env.DATABASE_URL).pathname;

  if (database !== "/workout_tracker_test") {
    throw new Error("Tests must use workout_tracker_test");
  }
}
const _config = {
  port: env.PORT,
  databaseURL: env.DATABASE_URL,
  env: env.NODE_ENV,
  apiPrefix: env.API_PREFIX,
  logLevel: env.LOG_LEVEL,
  corsOrigin: env.CORS_ORIGIN,
  jwtSecret: env.JWT_SECRET,
  jwtAccessExpiresIn: env.JWT_ACCESS_EXPIRES_IN,
  refreshTokenExpiresIn: env.REFRESH_TOKEN_EXPIRES_IN,
  jwtIssuer: env.JWT_ISSUER,
  jwtAudience: env.JWT_AUDIENCE,
};

export const config = Object.freeze(_config);
