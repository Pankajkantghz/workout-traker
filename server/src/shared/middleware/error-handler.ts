import type { ErrorRequestHandler } from "express";
import { isHttpError } from "http-errors";
import { logger } from "../../config/logger";
import { sendError } from "../utils/api-response";

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (isHttpError(err) && err.expose) {
    sendError(res, err.statusCode, err.message);
    return;
  }

  logger.error({ err }, "Unexpected application error");

  sendError(res, 500, "Internal server error");
};
