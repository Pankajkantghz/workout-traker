import express, { ErrorRequestHandler, type Express } from "express";
import pinoHttp from "pino-http";

import createHttpError from "http-errors";

import { logger } from "./config/logger";
import { config } from "./config/index";
import usersRouter from "./features/users/user.routes";

const app: Express = express();

// Middleware
app.use(express.json());

app.use(
  pinoHttp({
    logger,
    autoLogging: {
      ignore: (req) => req.url === "/health",
    },
  }),
);

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Workout Tracker API is healthy",
  });
});

// Routes
app.use(`${config.apiPrefix}/users`, usersRouter);

// 404 handler

app.use((_req, _res, next) => {
  next(createHttpError(404, "Route not found"));
});

// Global error handler

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const statusCode = typeof err.statusCode === "number" ? err.statusCode : 500;

  return res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    errorStack: config.env === "development" ? err.stack : undefined,
  });
};

app.use(errorHandler);

export default app;
