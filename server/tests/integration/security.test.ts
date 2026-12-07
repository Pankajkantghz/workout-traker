import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../src/app";
import { config } from "../../src/config";

const healthPath = `${config.apiPrefix}/health`;

describe("Security Middleware", () => {
  it("should include security headers", async () => {
    const response = await request(app).get(healthPath);

    expect(response.headers["x-content-type-options"]).toBe("nosniff");
    expect(response.headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(response.headers["content-security-policy"]).toBeDefined();
  });

  it("should hide Express identification", async () => {
    const response = await request(app).get(healthPath);

    expect(response.headers["x-powered-by"]).toBeUndefined();
  });

  it("should allow the frontend origin", async () => {
    const response = await request(app)
      .get(healthPath)
      .set("Origin", "http://localhost:5173");

    expect(response.headers["access-control-allow-origin"])
      .toBe("http://localhost:5173");
  });

  it("should not authorize an untrusted origin", async () => {
    const response = await request(app)
      .get(healthPath)
      .set("Origin", "https://untrusted.example.com");

    expect(response.headers["access-control-allow-origin"])
      .not.toBe("https://untrusted.example.com");
  });

  it("should reject oversized request bodies", async () => {
    const response = await request(app)
      .post(healthPath)
      .send({ data: "a".repeat(110 * 1024) });

    expect(response.status).toBe(413);
    expect(response.body.success).toBe(false);
  });
});