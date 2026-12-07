import { describe, it, expect } from "vitest";
import request from "supertest";
import express from "express";
import { createRateLimiter } from "../../src/shared/middleware/rate-limiter";

describe("API Rate Limiter", () => {
  const createTestApp = () => {
    const app = express();

    app.use(createRateLimiter(2));

    app.get("/test", (_req, res) => {
      res.status(200).json({ success: true });
    });

    return app;
  };

  it("should allow requests within the limit", async () => {
    const app = createTestApp();

    const response = await request(app).get("/test");

    expect(response.status).toBe(200);
  });

  it("should reject requests exceeding the limit", async () => {
    const app = createTestApp();

    await request(app).get("/test");
    await request(app).get("/test");

    const response = await request(app).get("/test");

    expect(response.status).toBe(429);
    expect(response.body.success).toBe(false);
  });

  it("should include rate limit headers", async () => {
    const app = createTestApp();

    const response = await request(app).get("/test");

    expect(response.headers["ratelimit"]).toBeDefined();
    expect(response.headers["ratelimit-policy"]).toBeDefined();
  });
});