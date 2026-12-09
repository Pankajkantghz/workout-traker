import { Router } from "express";
import { signupController } from "./auth.controller";
import { signupSchema } from "./auth.schema";
import { validate } from "../../shared/middleware/validate";

const authRouter = Router();

authRouter.post("/signup", validate(signupSchema), signupController);

export default authRouter;
