# Logical Database Design

**Project:** Workout Tracker  
**Phase:** Epic 00 — Database Design  
**Status:** Proposed for review  
**Version:** 1.0  
**Prerequisite:** Conceptual Database Design

## 1. Overview

The logical database design converts the conceptual business entities into a structured relational model.

This document defines entity attributes, primary keys, foreign keys, relationships, cardinality, optionality and business constraints independently of physical database implementation.

## 2. Objectives

- Define attributes for each entity.
- Identify primary, foreign and candidate keys.
- Establish mandatory and optional attributes.
- Resolve many-to-many relationships.
- Eliminate unnecessary data redundancy.
- Achieve Third Normal Form (3NF).
- Establish the foundation for physical database design.

## 3. Entity Definitions

### 3.1 Users

Stores user identity, account information and authentication state.

| Attribute | Key | Required | Description |
|---|---|---|---|
| id | PK | Yes | Unique user identifier |
| name | — | Yes | User's name |
| email | UK | Yes | Unique email address |
| password_hash | — | Yes | Hashed password |
| token_version | — | Yes | Access token invalidation version |
| created_at | — | Yes | Account creation timestamp |
| updated_at | — | Yes | Last modification timestamp |

**Constraints:**

- Email must be unique and normalized.
- Passwords must be stored as secure hashes.
- Token version must be a non-negative integer.
- Token version is incremented when all sessions are revoked.

### 3.2 Refresh Tokens

Stores refresh token information for session management, token rotation and reuse detection.

| Attribute | Key | Required | Description |
|---|---|---|---|
| id | PK | Yes | Unique token identifier |
| user_id | FK | Yes | Associated user |
| token_hash | UK | Yes | Unique refresh token hash |
| family_id | — | Yes | Login session identifier |
| expires_at | — | Yes | Token expiration timestamp |
| revoked_at | — | No | Token revocation timestamp |
| created_at | — | Yes | Token creation timestamp |

**Constraints:**

- Every token belongs to an existing user.
- Refresh tokens must be stored as hashes.
- Token hashes must be unique.
- Expiration time must be later than creation time.
- Each login creates a new token family.
- Token rotation preserves the family identifier.
- Only one unrevoked token is permitted per family.
- Revoked tokens are retained for reuse detection.
- Deleting a user removes their refresh tokens.

### 3.3 Exercises

Stores the predefined exercise catalog.

| Attribute | Key | Required | Description |
|---|---|---|---|
| id | PK | Yes | Unique exercise identifier |
| name | UK | Yes | Unique exercise name |
| description | — | Yes | Exercise description |
| category | — | Yes | Exercise classification |
| muscle_group | — | Yes | Primary muscle group |
| created_at | — | Yes | Record creation timestamp |

**Constraints:**

- Exercise names must be unique.
- Category must belong to the exercise category domain.
- Muscle group must belong to the muscle group domain.
- Exercises are populated through data seeding.
- Referenced exercises cannot be deleted.

### 3.4 Workouts

Stores planned, scheduled and completed workouts.

| Attribute | Key | Required | Description |
|---|---|---|---|
| id | PK | Yes | Unique workout identifier |
| user_id | FK | Yes | Workout owner |
| title | — | Yes | Workout title |
| scheduled_at | — | Yes | Scheduled workout timestamp |
| status | — | Yes | Workout lifecycle status |
| comments | — | No | Workout comments |
| completed_at | — | Conditional | Actual completion timestamp |
| created_at | — | Yes | Record creation timestamp |
| updated_at | — | Yes | Last modification timestamp |

**Constraints:**

- Every workout belongs to an existing user.
- Every workout must contain at least one exercise.
- Default workout status is PENDING.
- COMPLETED workouts must have a completion timestamp.
- PENDING and CANCELLED workouts must not have a completion timestamp.
- Users can only access their own workouts.
- Deleting a user removes their workouts.

### 3.5 Workout Exercises

Resolves the many-to-many relationship between workouts and exercises and stores exercise performance.

| Attribute | Key | Required | Description |
|---|---|---|---|
| id | PK | Yes | Unique record identifier |
| workout_id | FK | Yes | Associated workout |
| exercise_id | FK | Yes | Associated exercise |
| sets | — | Yes | Number of sets |
| reps | — | Yes | Repetitions per set |
| weight_kg | — | Yes | Weight in kilograms |
| order_index | CK | Yes | Exercise position within workout |
| notes | — | No | Exercise-specific notes |
| created_at | — | Yes | Record creation timestamp |
| updated_at | — | Yes | Last modification timestamp |

**Constraints:**

- Sets must be greater than zero.
- Repetitions must be greater than zero.
- Weight must be greater than or equal to zero.
- Order index must be greater than or equal to zero.
- The combination of workout_id and order_index must be unique.
- Deleting a workout removes its associated workout exercises.
- An exercise may appear multiple times within the same workout at different positions.

## 4. Domain Definitions

### 4.1 Exercise Category

- STRENGTH
- CARDIO
- FLEXIBILITY

### 4.2 Muscle Group

- CHEST
- BACK
- LEGS
- SHOULDERS
- BICEPS
- TRICEPS
- FOREARMS
- CORE
- FULL_BODY
- OTHER

### 4.3 Workout Status

- PENDING
- COMPLETED
- CANCELLED

## 5. Relationship Definitions

| Parent Entity | Child Entity | Foreign Key | Cardinality |
|---|---|---|---|
| users | refresh_tokens | user_id | 1 : 0..N |
| users | workouts | user_id | 1 : 0..N |
| workouts | workout_exercises | workout_id | 1 : 1..N |
| exercises | workout_exercises | exercise_id | 1 : 0..N |

The workout_exercises entity resolves the many-to-many relationship between workouts and exercises.

## 6. Referential Integrity

| Parent Entity | Child Entity | Deletion Policy |
|---|---|---|
| users | refresh_tokens | CASCADE |
| users | workouts | CASCADE |
| workouts | workout_exercises | CASCADE |
| exercises | workout_exercises | RESTRICT |

Cascade deletion removes dependent records that cannot exist independently.

Restrict deletion prevents the removal of exercises referenced by historical workout records.

## 7. Key Definitions

### 7.1 Primary Keys

Every entity has an independent primary key named id.

### 7.2 Unique and Alternate Keys

| Entity | Unique Attribute |
|---|---|
| users | email |
| refresh_tokens | token_hash |
| exercises | name |
| workout_exercises | (workout_id, order_index) |

### 7.3 Foreign Keys

| Entity | Foreign Key | Referenced Key |
|---|---|---|
| refresh_tokens | user_id | users.id |
| workouts | user_id | users.id |
| workout_exercises | workout_id | workouts.id |
| workout_exercises | exercise_id | exercises.id |

## 8. Database Normalization

### 8.1 First Normal Form (1NF)

- Every attribute contains an atomic value.
- Every entity has a primary key.
- Repeating exercise groups are stored as separate records.
- Multiple exercises are not stored as arrays inside workouts.

**Result:** The proposed model satisfies 1NF.

### 8.2 Second Normal Form (2NF)

- The model satisfies 1NF.
- Every non-key attribute depends on the entire candidate key.
- Exercise catalog information is separated from workout performance information.
- Workout exercise performance depends on the specific exercise occurrence within a workout.

**Result:** The proposed model satisfies 2NF.

### 8.3 Third Normal Form (3NF)

- The model satisfies 2NF.
- Non-key attributes do not depend transitively on other non-key attributes.
- User information is not duplicated inside workouts.
- Exercise information is not duplicated inside workout_exercises.
- Derived reporting information is not stored separately.

**Result:** The proposed model satisfies 3NF under the defined business rules and functional dependencies.

## 9. Derived Data

The following information is calculated dynamically rather than stored in separate tables.

| Metric | Calculation |
|---|---|
| Total workouts | Count of completed workouts |
| Total sets | Sum of sets |
| Total repetitions | Sum of sets multiplied by reps |
| Exercise volume | sets × reps × weight_kg |
| Total workout volume | Sum of exercise volumes |
| Maximum lifted weight | Maximum recorded weight |
| Exercise progression | Historical completed workout performance |

Reports use completed workouts and their actual completion timestamps.

## 10. Data Integrity Strategy

Data integrity is maintained through:

- Primary keys
- Foreign keys
- Unique constraints
- Domain constraints
- Required attributes
- Check constraints
- Database transactions
- Application-level validation

Cross-record rules, such as requiring at least one exercise per workout, will be enforced through transactional application logic.

Authentication token rotation and reuse detection must also be implemented atomically.

## 11. Logical ERD

The logical entity relationship diagram represents all five entities, their attributes, keys and relationships.

```mermaid
erDiagram
    USERS ||--o{ REFRESH_TOKENS : owns
    USERS ||--o{ WORKOUTS : creates
    WORKOUTS ||--|{ WORKOUT_EXERCISES : contains
    EXERCISES ||--o{ WORKOUT_EXERCISES : references

    USERS {
        identifier id PK
        string name
        string email UK
        string password_hash
        integer token_version
        datetime created_at
        datetime updated_at
    }

    REFRESH_TOKENS {
        identifier id PK
        identifier user_id FK
        string token_hash UK
        identifier family_id
        datetime expires_at
        datetime revoked_at
        datetime created_at
    }

    EXERCISES {
        identifier id PK
        string name UK
        string description
        domain category
        domain muscle_group
        datetime created_at
    }

    WORKOUTS {
        identifier id PK
        identifier user_id FK
        string title
        datetime scheduled_at
        domain status
        string comments
        datetime completed_at
        datetime created_at
        datetime updated_at
    }

    WORKOUT_EXERCISES {
        identifier id PK
        identifier workout_id FK
        identifier exercise_id FK
        integer sets
        integer reps
        decimal weight_kg
        integer order_index
        string notes
        datetime created_at
        datetime updated_at
    }
```

The ERD is maintained alongside this document in the project repository.

## 12. Known Limitations

- Planned and actual exercise performance are not stored separately.
- Individual sets cannot have different repetitions or weights within a single workout exercise record.
- Exercise classification supports only one primary muscle group.
- Cardio duration and distance are not supported.
- Historical reports reflect the currently stored workout records.

## 13. Conclusion

The logical database model consists of five normalized relational entities that satisfy the initial Workout Tracker requirements.

The next phase is Physical Database Design, where PostgreSQL-specific data types, default values, constraints, indexes and storage decisions will be finalized.