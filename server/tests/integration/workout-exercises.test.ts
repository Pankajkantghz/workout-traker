import { describe, it, expect, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import type { PoolClient } from "pg";
import { pool } from "../../src/shared/database/pool";
import { withTestTransaction } from "../helpers/transaction";

const createTestData = async (client: PoolClient) => {
  const user = await client.query(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id`,
    ["Test User", `${randomUUID()}@example.com`, "test_hash"]
  );

  const workout = await client.query(
    `INSERT INTO workouts (user_id, title, scheduled_at)
     VALUES ($1, $2, NOW())
     RETURNING id`,
    [user.rows[0].id, "Push Day"]
  );

  const exercise = await client.query(
    `INSERT INTO exercises
     (name, description, category, muscle_group)
     VALUES ($1, $2, 'STRENGTH', 'CHEST')
     RETURNING id`,
    [`Test Exercise ${randomUUID()}`, "Test description"]
  );

  return {
    workoutId: workout.rows[0].id,
    exerciseId: exercise.rows[0].id,
  };
};

const insertSql = `
  INSERT INTO workout_exercises
  (workout_id, exercise_id, sets, reps, weight_kg, order_index)
  VALUES ($1, $2, $3, $4, $5, $6)
  RETURNING *
`;

describe("Workout Exercises Database", () => {
  // Test 1: Valid workout exercise
  it("should create a workout exercise successfully", async () => {
    await withTestTransaction(async (client) => {
      const { workoutId, exerciseId } =
        await createTestData(client);

      const result = await client.query(insertSql, [
        workoutId, exerciseId, 3, 10, 60, 0,
      ]);

      expect(result.rows[0].id).toBeDefined();
      expect(result.rows[0].sets).toBe(3);
      expect(result.rows[0].reps).toBe(10);
      expect(Number(result.rows[0].weight_kg)).toBe(60);
    });
  });

  // Test 2: Invalid sets
  it("should reject zero sets", async () => {
    await withTestTransaction(async (client) => {
      const { workoutId, exerciseId } =
        await createTestData(client);

      await expect(
        client.query(insertSql, [
          workoutId, exerciseId, 0, 10, 60, 0,
        ])
      ).rejects.toMatchObject({
        code: "23514",
        constraint: "chk_workout_exercises_sets",
      });
    });
  });

  // Test 3: Invalid repetitions
  it("should reject zero repetitions", async () => {
    await withTestTransaction(async (client) => {
      const { workoutId, exerciseId } =
        await createTestData(client);

      await expect(
        client.query(insertSql, [
          workoutId, exerciseId, 3, 0, 60, 0,
        ])
      ).rejects.toMatchObject({
        code: "23514",
        constraint: "chk_workout_exercises_reps",
      });
    });
  });

  // Test 4: Invalid weight
  it("should reject negative weight", async () => {
    await withTestTransaction(async (client) => {
      const { workoutId, exerciseId } =
        await createTestData(client);

      await expect(
        client.query(insertSql, [
          workoutId, exerciseId, 3, 10, -60, 0,
        ])
      ).rejects.toMatchObject({
        code: "23514",
        constraint: "chk_workout_exercises_weight",
      });
    });
  });

  // Test 5: Invalid exercise ordering
  it("should reject negative order index", async () => {
    await withTestTransaction(async (client) => {
      const { workoutId, exerciseId } =
        await createTestData(client);

      await expect(
        client.query(insertSql, [
          workoutId, exerciseId, 3, 10, 60, -1,
        ])
      ).rejects.toMatchObject({
        code: "23514",
        constraint: "chk_workout_exercises_order",
      });
    });
  });

  // Test 6: Duplicate exercise position
  it("should reject duplicate order indexes", async () => {
    await withTestTransaction(async (client) => {
      const { workoutId, exerciseId } =
        await createTestData(client);

      await client.query(insertSql, [
        workoutId, exerciseId, 3, 10, 60, 0,
      ]);

      await expect(
        client.query(insertSql, [
          workoutId, exerciseId, 4, 8, 70, 0,
        ])
      ).rejects.toMatchObject({
        code: "23505",
      });
    });
  });

  // Test 7: Cascade deletion
  it("should delete exercises when their workout is deleted", async () => {
    await withTestTransaction(async (client) => {
      const { workoutId, exerciseId } =
        await createTestData(client);

      await client.query(insertSql, [
        workoutId, exerciseId, 3, 10, 60, 0,
      ]);

      await client.query(
        "DELETE FROM workouts WHERE id = $1",
        [workoutId]
      );

      const result = await client.query(
        "SELECT id FROM workout_exercises WHERE workout_id = $1",
        [workoutId]
      );

      expect(result.rowCount).toBe(0);
    });
  });

  // Test 8: Restrict exercise deletion
  it("should prevent deleting a referenced catalog exercise", async () => {
    await withTestTransaction(async (client) => {
      const { workoutId, exerciseId } =
        await createTestData(client);

      await client.query(insertSql, [
        workoutId, exerciseId, 3, 10, 60, 0,
      ]);

      await expect(
        client.query(
          "DELETE FROM exercises WHERE id = $1",
          [exerciseId]
        )
      ).rejects.toMatchObject({
        code: "23503",
      });
    });
  });

  afterAll(async () => {
    await pool.end();
  });
});