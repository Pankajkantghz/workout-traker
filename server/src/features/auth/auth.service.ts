import bcrypt from "bcryptjs";
import createHttpError from "http-errors";
import { createUser, findUserByEmail } from "./auth.repository";
import type { SignupInput, UserResponse } from "./auth.types";

export const signup = async (
  input: SignupInput,
): Promise<UserResponse> => {
  const existingUser = await findUserByEmail(input.email);

  if (existingUser) {
    throw createHttpError(409, "Email already registered");
  }

  const passwordHash = await bcrypt.hash(input.password, 12);

  try {
    return await createUser({
      name: input.name,
      email: input.email,
      passwordHash,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw createHttpError(409, "Email already registered");
    }

    throw error;
  }
};