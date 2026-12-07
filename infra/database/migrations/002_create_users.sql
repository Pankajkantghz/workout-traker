CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    token_version INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_users_name
        CHECK (btrim(name) <> ''),

    CONSTRAINT chk_users_email_normalized
        CHECK (email = lower(btrim(email))),

    CONSTRAINT chk_users_token_version
        CHECK (token_version >= 0)
);