import { NextFunction, Request, Response, Router } from "express";

const authRouter = Router();

authRouter.post("/signup", async(
  req: Request,
  res: Response,
  next: NextFunction,
)=>{

})