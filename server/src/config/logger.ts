import pino from "pino";
import { config } from "./index";

export const logger = pino({
  level: process.env.LOG_LEVEL ?? (config.isProduction ? "info" : "debug"),
  transport: !config.isProduction
    ? {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "SYS:standard",
          ignore: "pid,hostname",
        },
      }
    : undefined,
});