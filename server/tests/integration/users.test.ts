import { describe, it, expect, afterAll } from "vitest";
import { pool } from "../../src/shared/database/pool";
import { withTestTransaction } from "../helpers/transaction";

describe("Users Database", () => {
  it("should create a user successfully", async () => {
    await withTestTransaction(async (client) => {
      const result = await client.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING *`,
        ["Test User", "test@example.com", "test_hash"]
      );

      const user = result.rows[0];

      expect(user.id).toBeDefined();
      expect(user.name).toBe("Test User");
      expect(user.email).toBe("test@example.com");
      expect(user.token_version).toBe(0);
      expect(user.created_at).toBeDefined();
    });
  });

  it("should reject duplicate emails", async () => {
    await withTestTransaction(async (client) => {
      const sql = `
        INSERT INTO users (name, email, password_hash)
        VALUES ($1, $2, $3)
      `;

      await client.query(sql, [
        "User One",
        "duplicate@example.com",
        "test_hash",
      ]);

      await expect(
        client.query(sql, [
          "User Two",
          "duplicate@example.com",
          "test_hash",
        ])
      ).rejects.toMatchObject({
        code: "23505",
        constraint: "users_email_key",
      });
    });
  });

  it("should reject uppercase emails", async () => {
    await withTestTransaction(async (client) => {
      await expect(
        client.query(
          `INSERT INTO users (name, email, password_hash)
           VALUES ($1, $2, $3)`,
          ["Test User", "TEST@EXAMPLE.COM", "test_hash"]
        )
      ).rejects.toMatchObject({
        code: "23514",
        constraint: "chk_users_email_normalized",
      });
    });
  });

  afterAll(async () => {
    await pool.end();
  });
});