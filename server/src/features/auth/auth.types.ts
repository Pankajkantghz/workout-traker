import type { z } from "zod";
import type { loginSchema, signupSchema } from "./auth.schema";

export type SignupInput = z.infer<typeof signupSchema>;

export type LoginInput = z.infer<typeof loginSchema>;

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