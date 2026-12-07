import type { ErrorRequestHandler } from "express";
import { isHttpError } from "http-errors";
import { logger } from "../../config/logger";

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (isHttpError(err) && err.expose) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
    return;
  }

  logger.error({ err }, "Unexpected application error");

  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};
