import type { z } from "zod";
import type { signupSchema } from "./auth.schema";

export type SignupInput = z.infer<typeof signupSchema>;

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}