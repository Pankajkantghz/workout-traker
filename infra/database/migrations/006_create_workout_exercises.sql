CREATE TABLE workout_exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workout_id UUID NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
    exercise_id UUID NOT NULL REFERENCES exercises(id) ON DELETE RESTRICT,
    sets INTEGER NOT NULL,
    reps INTEGER NOT NULL,
    weight_kg NUMERIC(7,2) NOT NULL DEFAULT 0,
    order_index INTEGER NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_workout_exercises_sets
        CHECK (sets > 0),

    CONSTRAINT chk_workout_exercises_reps
        CHECK (reps > 0),

    CONSTRAINT chk_workout_exercises_weight
        CHECK (weight_kg >= 0),

    CONSTRAINT chk_workout_exercises_order
        CHECK (order_index >= 0),

    UNIQUE (workout_id, order_index)
);