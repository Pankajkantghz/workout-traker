import express, { type Express } from "express";
import pinoHttp from "pino-http";
import createHttpError from "http-errors";

import { logger } from "./config/logger";
import { errorHandler } from "./shared/middleware/error-handler";
import { config } from "./config";

const app: Express = express();

// Request logging
app.use(
  pinoHttp({
    logger,
    autoLogging: {
      ignore: (req) => req.url === `${config.apiPrefix}/health`,
    },
  }),
);

// Request parsing
app.use(express.json());

// Health check
app.get(`${config.apiPrefix}/health`, (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Workout Tracker API is healthy",
  });
});

// Feature routes

// 404 handler
app.use((_req, _res, next) => {
  next(createHttpError(404, "Route not found"));
});

// Global error handler
app.use(errorHandler);

export default app;
