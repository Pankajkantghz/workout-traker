import type { PoolClient } from "pg";
import { pool } from "../../src/shared/database/pool";

export const withTestTransaction = async <T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> => {
  const client = await pool.connect();

  let destroyConnection = false;

  try {
    await client.query("BEGIN");

    return await callback(client);
  } finally {
    try {
      await client.query("ROLLBACK");
    } catch (error) {
      destroyConnection = true;
      console.error("Test rollback failed:", error);
    } finally {
      client.release(destroyConnection);
    }
  }
};