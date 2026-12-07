import { describe, it, expect, afterAll } from "vitest";
import { pool } from "../../src/shared/database/pool";

describe("Users Database", () => {
  it("should create a user successfully", async () => {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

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

    } finally {
      try {
        await client.query("ROLLBACK");
      } finally {
        client.release();
      }
    }
  });

  afterAll(async () => {
    await pool.end();
  });
});