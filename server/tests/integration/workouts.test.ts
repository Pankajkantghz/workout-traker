import { describe, it, expect, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import { pool } from "../../src/shared/database/pool";
import { withTestTransaction } from "../helpers/transaction";

describe("Workouts Database", () => {
  // Test 1: Foreign key validation
  it("should reject workouts with an invalid user ID", async () => {
    await withTestTransaction(async (client) => {
      await expect(
        client.query(
          `INSERT INTO workouts (user_id, title, scheduled_at)
           VALUES ($1, $2, NOW())`,
          [randomUUID(), "Push Day"]
        )
      ).rejects.toMatchObject({
        code: "23503",
        constraint: "workouts_user_id_fkey",
      });
    });
  });

  // Test 2: Cascade deletion
  it("should delete workouts when their owner is deleted", async () => {
    await withTestTransaction(async (client) => {
      const user = await client.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id`,
        ["Test User", "cascade@example.com", "test_hash"]
      );

      const userId = user.rows[0].id;

      const workout = await client.query(
        `INSERT INTO workouts (user_id, title, scheduled_at)
         VALUES ($1, $2, NOW())
         RETURNING id`,
        [userId, "Push Day"]
      );

      await client.query(
        "DELETE FROM users WHERE id = $1",
        [userId]
      );

      const result = await client.query(
        "SELECT id FROM workouts WHERE id = $1",
        [workout.rows[0].id]
      );

      expect(result.rowCount).toBe(0);
    });
  });

  // Test 3: Workout completion constraint
  it("should reject completed workouts without completed_at", async () => {
    await withTestTransaction(async (client) => {
      const user = await client.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id`,
        ["Test User", "completion@example.com", "test_hash"]
      );

      await expect(
        client.query(
          `INSERT INTO workouts
           (user_id, title, scheduled_at, status)
           VALUES ($1, $2, NOW(), 'COMPLETED')`,
          [user.rows[0].id, "Push Day"]
        )
      ).rejects.toMatchObject({
        code: "23514",
        constraint: "chk_workouts_completion",
      });
    });
  });

  afterAll(async () => {
    await pool.end();
  });
});