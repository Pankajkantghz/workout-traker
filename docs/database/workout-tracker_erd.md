# Workout Tracker Database Schema (ERD)

Generate an Entity-Relationship Diagram (ERD) with tables, primary keys (`PK`), foreign keys (`FK`), unique constraints, and relationships from the schema below.

## Entities & Columns

- **users**
  - `id` (UUID, PK)
  - `name` (VARCHAR, NOT NULL)
  - `email` (VARCHAR, UNIQUE, NOT NULL)
  - `password_hash` (TEXT, NOT NULL)
  - `token_version` (INTEGER, DEFAULT 0, NOT NULL)
  - `created_at` (TIMESTAMPTZ, NOT NULL)
  - `updated_at` (TIMESTAMPTZ, NOT NULL)

- **refresh_tokens**
  - `id` (UUID, PK)
  - `user_id` (UUID, FK -> users.id, NOT NULL)
  - `token_hash` (TEXT, UNIQUE, NOT NULL)
  - `family_id` (UUID, NOT NULL)
  - `expires_at` (TIMESTAMPTZ, NOT NULL)
  - `revoked_at` (TIMESTAMPTZ, nullable)
  - `created_at` (TIMESTAMPTZ, NOT NULL)

- **exercises**
  - `id` (UUID, PK)
  - `name` (VARCHAR, UNIQUE, NOT NULL)
  - `description` (TEXT)
  - `category` (VARCHAR, NOT NULL)
  - `muscle_group` (VARCHAR, NOT NULL)
  - `created_at` (TIMESTAMPTZ, NOT NULL)

- **workouts**
  - `id` (UUID, PK)
  - `user_id` (UUID, FK -> users.id, NOT NULL)
  - `title` (VARCHAR, NOT NULL)
  - `scheduled_at` (TIMESTAMPTZ, NOT NULL)
  - `status` (VARCHAR, NOT NULL)
  - `comments` (TEXT)
  - `completed_at` (TIMESTAMPTZ, nullable)
  - `created_at` (TIMESTAMPTZ, NOT NULL)
  - `updated_at` (TIMESTAMPTZ, NOT NULL)

- **workout_exercises**
  - `id` (UUID, PK)
  - `workout_id` (UUID, FK -> workouts.id, NOT NULL)
  - `exercise_id` (UUID, FK -> exercises.id, NOT NULL)
  - `sets` (INTEGER, NOT NULL)
  - `reps` (INTEGER, NOT NULL)
  - `weight_kg` (DECIMAL, NOT NULL)
  - `order_index` (INTEGER, NOT NULL)
  - `notes` (TEXT)
  - `created_at` (TIMESTAMPTZ, NOT NULL)
  - `updated_at` (TIMESTAMPTZ, NOT NULL)

## Relationships

- One `users.id` to many `refresh_tokens.user_id` (`1:N`)
- One `users.id` to many `workouts.user_id` (`1:N`)
- One `workouts.id` to many `workout_exercises.workout_id` (`1:N`)
- One `exercises.id` to many `workout_exercises.exercise_id` (`1:N`)