import { describe, it, expect } from "vitest";
import request from "supertest";
import express from "express";
import { z } from "zod";
import { validate } from "../../src/shared/middleware/validate";

const app = express();

app.use(express.json());

const bodySchema = z.object({
  name: z.string().trim().min(1),
  email: z.email(),
});

const querySchema = z.object({
  page: z.coerce.number().int().positive(),
});

const paramsSchema = z.object({
  id: z.uuid(),
});

app.post("/body", validate(bodySchema), (_req, res) => {
  res.status(200).json(res.locals.body);
});

app.get("/query", validate(querySchema, "query"), (_req, res) => {
  res.status(200).json(res.locals.query);
});

app.get("/params/:id", validate(paramsSchema, "params"), (_req, res) => {
  res.status(200).json(res.locals.params);
});

describe("Request Validation", () => {
  it("should accept valid request bodies", async () => {
    const response = await request(app)
      .post("/body")
      .send({
        name: "Test User",
        email: "test@example.com",
      });

    expect(response.status).toBe(200);
    expect(response.body.name).toBe("Test User");
  });

  it("should reject invalid request bodies", async () => {
    const response = await request(app)
      .post("/body")
      .send({
        name: "",
        email: "invalid-email",
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed");
    expect(response.body.errors).toHaveLength(2);
  });

  it("should preserve transformed values", async () => {
    const response = await request(app)
      .post("/body")
      .send({
        name: "  Test User  ",
        email: "test@example.com",
      });

    expect(response.status).toBe(200);
    expect(response.body.name).toBe("Test User");
  });

  it("should validate and transform query parameters", async () => {
    const response = await request(app)
      .get("/query?page=2");

    expect(response.status).toBe(200);
    expect(response.body.page).toBe(2);
  });

  it("should reject invalid query parameters", async () => {
    const response = await request(app)
      .get("/query?page=-1");

    expect(response.status).toBe(400);
  });

  it("should reject invalid route parameters", async () => {
    const response = await request(app)
      .get("/params/invalid-id");

    expect(response.status).toBe(400);
  });
});