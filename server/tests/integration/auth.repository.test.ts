import { describe, it, expect, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import { pool } from "../../src/shared/database/pool";
import { createUser, findUserByEmail } from "../../src/features/auth/auth.repository";

describe("Auth Repository", () => {
  const email = `test-${randomUUID()}@example.com`;

  const userInput = {
    name: "Test User",
    email,
    passwordHash: "test-password-hash",
  };

  afterAll(async () => {
    try {
      await pool.query("DELETE FROM users WHERE email = $1", [email]);
    } finally {
      await pool.end();
    }
  });

  it("should create a new user", async () => {
    const user = await createUser(userInput);

    expect(user.id).toBeDefined();
    expect(user.name).toBe(userInput.name);
    expect(user.email).toBe(email);
    expect(user.createdAt).toBeInstanceOf(Date);
  });

  it("should find a user by email", async () => {
    const user = await findUserByEmail(email);

    expect(user).not.toBeNull();
    expect(user?.email).toBe(email);
  });

  it("should return null for a nonexistent user", async () => {
    const user = await findUserByEmail(`${randomUUID()}@example.com`);

    expect(user).toBeNull();
  });

  it("should not expose the password hash", async () => {
    const user = await findUserByEmail(email);

    expect(user).not.toBeNull();
    expect(user).not.toHaveProperty("passwordHash");
    expect(user).not.toHaveProperty("password_hash");
  });

  it("should reject duplicate emails", async () => {
    await expect(createUser(userInput)).rejects.toMatchObject({
      code: "23505",
    });
  });
});
