import { pool } from "../../shared/database/pool";
import { CreateUserInput, UserResponse } from "./auth.types";

export const findUserByEmail = async (email: string): Promise<UserResponse | null> => {
  const result = await pool.query<UserResponse>(
    `SELECT id, name, email, created_at AS "createdAt"
     FROM users
     WHERE email = $1`,
    [email],
  );

  return result.rows[0] ?? null;
};

export const createUser = async (input: CreateUserInput): Promise<UserResponse> => {
  const result = await pool.query<UserResponse>(
    `INSERT INTO users (name, email, password_hash)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, created_at AS "createdAt"`,
    [input.name, input.email, input.passwordHash],
  );

  return result.rows[0];
};
