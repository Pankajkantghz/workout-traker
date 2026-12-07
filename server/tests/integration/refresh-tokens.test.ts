import { describe, it, expect, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import type { PoolClient } from "pg";
import { pool } from "../../src/shared/database/pool";
import { withTestTransaction } from "../helpers/transaction";

const createUser = async (client: PoolClient) => {
  const result = await client.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id`,
    ["Test User", `${randomUUID()}@example.com`, "test_hash"]
  );

  return result.rows[0].id;
};

describe("Refresh Tokens Database", () => {
  // Test 1: Valid refresh token
  it("should create a refresh token successfully", async () => {
    await withTestTransaction(async (client) => {
      const userId = await createUser(client);

      const result = await client.query(
        `INSERT INTO refresh_tokens
         (user_id, token_hash, family_id, expires_at)
         VALUES ($1, $2, $3, NOW() + INTERVAL '7 days')
         RETURNING *`,
        [userId, randomUUID(), randomUUID()]
      );

      expect(result.rows[0].id).toBeDefined();
      expect(result.rows[0].user_id).toBe(userId);
      expect(result.rows[0].revoked_at).toBeNull();
    });
  });

  // Test 2: Token expiration constraint
  it("should reject invalid token expiration", async () => {
    await withTestTransaction(async (client) => {
      const userId = await createUser(client);

      await expect(
        client.query(
          `INSERT INTO refresh_tokens
           (user_id, token_hash, family_id, expires_at)
           VALUES ($1, $2, $3, NOW() - INTERVAL '1 day')`,
          [userId, randomUUID(), randomUUID()]
        )
      ).rejects.toMatchObject({
        code: "23514",
        constraint: "chk_refresh_tokens_expiry",
      });
    });
  });

  // Test 3: Token family uniqueness
  it("should reject multiple unrevoked tokens in one family", async () => {
    await withTestTransaction(async (client) => {
      const userId = await createUser(client);
      const familyId = randomUUID();

      const sql = `
        INSERT INTO refresh_tokens
        (user_id, token_hash, family_id, expires_at)
        VALUES ($1, $2, $3, NOW() + INTERVAL '7 days')
      `;

      await client.query(sql, [
        userId,
        randomUUID(),
        familyId,
      ]);

      await expect(
        client.query(sql, [
          userId,
          randomUUID(),
          familyId,
        ])
      ).rejects.toMatchObject({
        code: "23505",
        constraint: "uq_refresh_tokens_unrevoked_family",
      });
    });
  });

  // Test 4: Token rotation
  it("should allow a new token after revoking the old token", async () => {
    await withTestTransaction(async (client) => {
      const userId = await createUser(client);
      const familyId = randomUUID();

      const sql = `
        INSERT INTO refresh_tokens
        (user_id, token_hash, family_id, expires_at)
        VALUES ($1, $2, $3, NOW() + INTERVAL '7 days')
        RETURNING id
      `;

      const oldToken = await client.query(sql, [
        userId,
        randomUUID(),
        familyId,
      ]);

      await client.query(
        `UPDATE refresh_tokens
         SET revoked_at = NOW()
         WHERE id = $1`,
        [oldToken.rows[0].id]
      );

      const newToken = await client.query(sql, [
        userId,
        randomUUID(),
        familyId,
      ]);

      expect(newToken.rows[0].id).toBeDefined();
      expect(newToken.rows[0].id).not.toBe(
        oldToken.rows[0].id
      );

      const result = await client.query(
        `SELECT id FROM refresh_tokens
         WHERE family_id = $1
         AND revoked_at IS NULL`,
        [familyId]
      );

      expect(result.rowCount).toBe(1);
      expect(result.rows[0].id).toBe(newToken.rows[0].id);
    });
  });

  afterAll(async () => {
    await pool.end();
  });
});