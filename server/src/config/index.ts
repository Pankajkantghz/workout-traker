import dotenv from "dotenv";

dotenv.config();

const requiredEnv = ["DATABASE_URL", "JWT_SECRET"] as const;

for (const key of requiredEnv) {
  if (!process.env[key]?.trim()) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

const nodeEnv = process.env.NODE_ENV ?? "development";
const isProduction = nodeEnv === "production" || nodeEnv === "prod";

const jwtSecret = process.env.JWT_SECRET!;

if (isProduction && Buffer.byteLength(jwtSecret, "utf8") < 32) {
  throw new Error("JWT_SECRET must be at least 32 bytes long in production");
}

if (isProduction && !process.env.CORS_ORIGINS?.trim()) {
  throw new Error("CORS_ORIGINS is required in production");
}

const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port <= 0) {
  throw new Error(`Invalid PORT value: ${process.env.PORT}`);
}

const rawCorsOrigins =
  process.env.CORS_ORIGINS ?? "http://localhost:5174,http://127.0.0.1:5174";

const corsOrigins = rawCorsOrigins
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

if (isProduction && corsOrigins.length === 0) {
  throw new Error("CORS_ORIGINS must contain at least one valid origin");
}

export const config = {
  nodeEnv,
  isProduction,
  port,
  apiPrefix: process.env.API_PREFIX?.trim() || "/api",
  databaseUrl: process.env.DATABASE_URL?.trim() || undefined,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || "7d",
  corsOrigins,
} as const;