import { describe, it, expect, afterAll } from "vitest";
import request from "supertest";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";

import app from "../../src/app";
import { config } from "../../src/config";
import { pool } from "../../src/shared/database/pool";

describe("POST /api/auth/signup", () => {
  const signupPath = `${config.apiPrefix}/auth/signup`;
  const emails: string[] = [];

  const createInput = () => {
    const email = `test-${randomUUID()}@example.com`;
    emails.push(email);

    return {
      name: "Test User",
      email,
      password: "Password@123",
    };
  };

  afterAll(async () => {
    try {
      await pool.query(
        "DELETE FROM users WHERE email = ANY($1::text[])",
        [emails],
      );
    } finally {
      await pool.end();
    }
  });

  it("should register a new user", async () => {
    const input = createInput();

    const response = await request(app)
      .post(signupPath)
      .send(input);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toMatchObject({
      name: input.name,
      email: input.email,
    });

    expect(response.body.data.id).toBeDefined();
    expect(response.body.data.createdAt).toBeDefined();
    expect(response.body.data).not.toHaveProperty("password");
    expect(response.body.data).not.toHaveProperty("passwordHash");
    expect(response.body.data).not.toHaveProperty("password_hash");
  });

  it("should store a hashed password", async () => {
    const input = createInput();

    const response = await request(app)
      .post(signupPath)
      .send(input);

    expect(response.status).toBe(201);

    const result = await pool.query(
      "SELECT password_hash FROM users WHERE email = $1",
      [input.email],
    );

    const hash = result.rows[0].password_hash;

    expect(hash).not.toBe(input.password);
    expect(await bcrypt.compare(input.password, hash)).toBe(true);
  });

  it("should reject duplicate emails", async () => {
    const input = createInput();

    const first = await request(app)
      .post(signupPath)
      .send(input);

    expect(first.status).toBe(201);

    const second = await request(app)
      .post(signupPath)
      .send(input);

    expect(second.status).toBe(409);
    expect(second.body.success).toBe(false);
  });

  it("should reject invalid input", async () => {
    const response = await request(app)
      .post(signupPath)
      .send({
        name: "",
        email: "invalid-email",
        password: "123",
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  it("should normalize email and name", async () => {
    const input = createInput();

    const response = await request(app)
      .post(signupPath)
      .send({
        ...input,
        name: "  Test User  ",
        email: `  ${input.email.toUpperCase()}  `,
      });

    expect(response.status).toBe(201);
    expect(response.body.data.name).toBe("Test User");
    expect(response.body.data.email).toBe(input.email);
  });

  it("should handle concurrent duplicate requests", async () => {
    const input = createInput();

    const responses = await Promise.all([
      request(app).post(signupPath).send(input),
      request(app).post(signupPath).send(input),
    ]);

    const statuses = responses.map((res) => res.status).sort();

    expect(statuses).toEqual([201, 409]);
  });
});