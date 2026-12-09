import express, { type Express } from "express";
import pinoHttp from "pino-http";
import createHttpError from "http-errors";

import { logger } from "./config/logger";
import { errorHandler } from "./shared/middleware/error-handler";
import { config } from "./config";
import helmet from "helmet";
import cors from "cors";
import { apiRateLimiter } from "./shared/middleware/rate-limiter";
import { sendSuccess } from "./shared/utils/api-response";
import swaggerUi from "swagger-ui-express";
import { openApiSpec } from "./docs/openapi";
import authRouter from "./features/auth/auth.routes";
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

// Security middleware
app.disable("x-powered-by");

app.use(helmet());

app.use(
  cors({
    origin: config.corsOrigin,
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Request parsing
app.use(express.json({ limit: "100kb" }));

// Health check
app.get(`${config.apiPrefix}/health`, (_req, res) => {
  sendSuccess(res, 200, "Workout Tracker API is healthy");
});

// API documentation
app.use(`${config.apiPrefix}/docs`, swaggerUi.serve, swaggerUi.setup(openApiSpec));

// Raw OpenAPI specification
app.get(`${config.apiPrefix}/docs.json`, (_req, res) => {
  res.json(openApiSpec);
});

// API rate limiting
app.use(config.apiPrefix, apiRateLimiter);

// Feature routes
app.use(`${config.apiPrefix}/auth`, authRouter);

// 404 handler
app.use((_req, _res, next) => {
  next(createHttpError(404, "Route not found"));
});

// Global error handler
app.use(errorHandler);

export default app;
