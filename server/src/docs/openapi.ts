import { config } from "../config";

export const openApiSpec = {
  openapi: "3.1.0",

  info: {
    title: "Workout Tracker API",
    version: "1.0.0",
    description: "API for managing workouts and tracking fitness progress.",
  },

  servers: [
    {
      url: config.apiPrefix,
      description: "Workout Tracker API",
    },
  ],

  tags: [
    { name: "Health" },
    { name: "Authentication" },
    { name: "Exercises" },
    { name: "Workouts" },
    { name: "Reports" },
  ],

  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Check API health",
        responses: {
          "200": {
            description: "API is healthy",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean" },
                    message: { type: "string" },
                  },
                },
                example: {
                  success: true,
                  message: "Workout Tracker API is healthy",
                },
              },
            },
          },
        },
      },
    },
  },

  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
  },
};