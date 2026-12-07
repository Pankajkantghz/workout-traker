import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { sendError } from "../utils/api-response";

type RequestSource = "body" | "query" | "params";

export const validate = (
  schema: ZodType,
  source: RequestSource = "body",
): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      sendError(res, 400, "Validation failed", errors);
      return;
    }

    res.locals[source] = result.data;

    next();
  };
};