import { describe, it, expect } from "vitest";
import request from "supertest";
import express from "express";

import app from "../../src/app";
import { config } from "../../src/config";
import { errorHandler } from "../../src/shared/middleware/error-handler";

describe("API Infrastructure", () => {
  it("should return 200 for health check", async () => {
    const response = await request(app)
      .get(`${config.apiPrefix}/health`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: "Workout Tracker API is healthy",
    });
  });

  it("should return 404 for unknown routes", async () => {
    const response = await request(app)
      .get(`${config.apiPrefix}/unknown`);

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      message: "Route not found",
    });
  });

  it("should return 400 for malformed JSON", async () => {
    const response = await request(app)
      .post(`${config.apiPrefix}/health`)
      .set("Content-Type", "application/json")
      .send('{"invalid":');

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should return 500 for unexpected errors", async () => {
    const testApp = express();

    testApp.get("/error", () => {
      throw new Error("Unexpected error");
    });

    testApp.use(errorHandler);

    const response = await request(testApp).get("/error");

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      success: false,
      message: "Internal server error",
    });
  });

  it("should not expose internal error details", async () => {
    const testApp = express();

    testApp.get("/error", () => {
      throw new Error("Sensitive database error");
    });

    testApp.use(errorHandler);

    const response = await request(testApp).get("/error");

    expect(response.status).toBe(500);
    expect(response.body.message).toBe("Internal server error");
    expect(response.body.errorStack).toBeUndefined();
    expect(response.text).not.toContain("Sensitive database error");
  });
});