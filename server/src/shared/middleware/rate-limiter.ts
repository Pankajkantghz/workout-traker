import rateLimit from "express-rate-limit";

export const createRateLimiter = (limit = 100) => {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      success: false,
      message: "Too many requests. Please try again later.",
    },
  });
};

export const apiRateLimiter = createRateLimiter();