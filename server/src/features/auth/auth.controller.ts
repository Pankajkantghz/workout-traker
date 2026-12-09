import type { RequestHandler } from "express";
import { signup } from "./auth.service";
import type { SignupInput } from "./auth.types";
import { sendSuccess } from "../../shared/utils/api-response";

export const signupController: RequestHandler = async (_req, res) => {
  const input: SignupInput = res.locals.body;

  const user = await signup(input);

  sendSuccess(res, 201, "User registered successfully", user);
};