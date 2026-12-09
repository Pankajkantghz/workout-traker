import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../src/app";
import { config } from "../../src/config";

describe("API Documentation", () => {
  it("should serve Swagger UI", async () => {
    const response = await request(app).get(`${config.apiPrefix}/docs/`);

    expect(response.status).toBe(200);
    expect(response.text).toContain("Swagger UI");
  });

  it("should return the OpenAPI specification", async () => {
    const response = await request(app).get(`${config.apiPrefix}/docs.json`);

    expect(response.status).toBe(200);
    expect(response.body.openapi).toBe("3.1.0");
    expect(response.body.info.title).toBe("Workout Tracker API");
  });

  it("should document the health endpoint", async () => {
    const response = await request(app).get(`${config.apiPrefix}/docs.json`);

    expect(response.body.paths["/health"].get).toBeDefined();
  });

  it("should define JWT authentication", async () => {
    const response = await request(app).get(`${config.apiPrefix}/docs.json`);

    expect(response.body.components.securitySchemes.bearerAuth).toEqual({
      type: "http",
      scheme: "bearer",
      bearerFormat: "JWT",
    });
  });

  it("should document the signup endpoint", async () => {
    const response = await request(app).get(`${config.apiPrefix}/docs.json`);

    const signup = response.body.paths["/auth/signup"].post;

    expect(signup).toBeDefined();
    expect(signup.requestBody.required).toBe(true);
    expect(signup.responses["201"]).toBeDefined();
    expect(signup.responses["400"]).toBeDefined();
    expect(signup.responses["409"]).toBeDefined();
  });
});
