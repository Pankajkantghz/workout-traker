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

    "/auth/signup": {
  post: {
    tags: ["Authentication"],
    summary: "Register a new user",
    description: "Creates a new user account.",
    requestBody: {
      required: true,
      content: {
        "application/json": {
          schema: {
            type: "object",
            required: ["name", "email", "password"],
            properties: {
              name: {
                type: "string",
                minLength: 1,
                maxLength: 100,
                example: "Pankaj Yadav",
              },
              email: {
                type: "string",
                format: "email",
                maxLength: 255,
                example: "pankaj@example.com",
              },
              password: {
                type: "string",
                format: "password",
                minLength: 8,
                maxLength: 72,
                writeOnly: true,
                description: "Maximum 72 UTF-8 bytes",
                example: "Password@123",
              },
            },
          },
        },
      },
    },
    responses: {
      "201": {
        description: "User registered successfully",
        content: {
          "application/json": {
            example: {
              success: true,
              message: "User registered successfully",
              data: {
                id: "550e8400-e29b-41d4-a716-446655440000",
                name: "Pankaj Yadav",
                email: "pankaj@example.com",
                createdAt: "2026-12-09T10:00:00.000Z",
              },
            },
          },
        },
      },
      "400": {
        description: "Validation failed",
      },
      "409": {
        description: "Email already registered",
      },
      "429": {
        description: "Too many requests",
      },
      "500": {
        description: "Internal server error",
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