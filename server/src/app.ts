import express from "express";
import pinoHttp from "pino-http";
import { logger } from "./config/logger";
import { config } from "../src/config";
import usersRouter from "./features/users/user.routes"
const app = express();

app.use(express.json());

app.use(
  pinoHttp({
    logger,
    autoLogging: {
      ignore: (req) => req.url === "/health",
    },
  }),
);

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Workout Tracker API is healthy",
  });

  app.use(`${config.apiPrefix}/users`, usersRouter);
});

export default app;
