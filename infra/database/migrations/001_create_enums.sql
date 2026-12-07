CREATE TYPE exercise_category AS ENUM (
    'STRENGTH',
    'CARDIO',
    'FLEXIBILITY'
);

CREATE TYPE muscle_group AS ENUM (
    'CHEST',
    'BACK',
    'LEGS',
    'SHOULDERS',
    'BICEPS',
    'TRICEPS',
    'FOREARMS',
    'CORE',
    'FULL_BODY',
    'OTHER'
);

CREATE TYPE workout_status AS ENUM (
    'PENDING',
    'COMPLETED',
    'CANCELLED'
);