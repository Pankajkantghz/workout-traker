-- Refresh token indexes

CREATE INDEX idx_refresh_tokens_user_id
ON refresh_tokens (user_id);

CREATE INDEX idx_refresh_tokens_family_id
ON refresh_tokens (family_id);

CREATE INDEX idx_refresh_tokens_expires_at
ON refresh_tokens (expires_at);

CREATE UNIQUE INDEX uq_refresh_tokens_unrevoked_family
ON refresh_tokens (family_id)
WHERE revoked_at IS NULL;


-- Exercise indexes

CREATE INDEX idx_exercises_category
ON exercises (category);

CREATE INDEX idx_exercises_muscle_group
ON exercises (muscle_group);


-- Workout indexes

CREATE INDEX idx_workouts_user_status_scheduled
ON workouts (user_id, status, scheduled_at);

CREATE INDEX idx_workouts_user_completed
ON workouts (user_id, completed_at)
WHERE status = 'COMPLETED';


-- Workout exercise indexes

CREATE INDEX idx_workout_exercises_exercise_id
ON workout_exercises (exercise_id);