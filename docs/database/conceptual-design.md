# Conceptual Database Design

**Project:** Workout Tracker  
**Phase:** Epic 00 — Database Design  
**Status:** Finalized  
**Version:** 1.0

## 1. Overview

The Workout Tracker application allows users to create accounts, manage workout plans, schedule workouts, record exercise performance, and track their fitness progress.

The conceptual database design defines the core business entities, their responsibilities, relationships, and business rules independently of database implementation.

## 2. Objectives

- Identify the core business entities.
- Define relationships between entities.
- Establish relationship cardinality.
- Define business rules.
- Maintain a simple, scalable and maintainable database model.
- Avoid unnecessary entities and premature complexity.

## 3. Core Entities

| Entity | Description |
|---|---|
| User | Represents a registered user of the application. |
| Refresh Token | Represents an authentication token associated with a user's login session. |
| Exercise | Represents a predefined exercise available in the exercise catalog. |
| Workout | Represents a user's planned, scheduled or completed workout. |
| Workout Exercise | Represents an exercise occurrence within a workout and its associated performance. |

## 4. Entity Relationships

| Parent Entity | Child Entity | Relationship | Cardinality |
|---|---|---|---|
| User | Refresh Token | One-to-Many | 1 : 0..N |
| User | Workout | One-to-Many | 1 : 0..N |
| Workout | Workout Exercise | One-to-Many | 1 : 1..N |
| Exercise | Workout Exercise | One-to-Many | 1 : 0..N |
| Workout | Exercise | Many-to-Many | M : N |

The many-to-many relationship between Workout and Exercise is resolved through the Workout Exercise associative entity.

## 5. Business Rules

### 5.1 User

- A user must have a unique email address.
- A user can create multiple workouts.
- A user can have multiple authentication sessions.
- A user can only access and manage their own workouts.

### 5.2 Refresh Token

- Every refresh token belongs to exactly one user.
- Each login creates a new token family.
- Token rotation preserves the existing token family.
- Reuse of a revoked refresh token invalidates its token family.
- A user can revoke individual sessions or all sessions.

### 5.3 Exercise

- Exercises are predefined and populated through data seeding.
- Every exercise has a unique name.
- Every exercise belongs to one exercise category.
- Every exercise has one primary muscle group.
- An exercise can be associated with multiple workouts.
- Users cannot modify the predefined exercise catalog.

### 5.4 Workout

- Every workout belongs to exactly one user.
- Every workout must contain at least one exercise.
- A workout can be scheduled for a specific date and time.
- A workout can be pending, completed or cancelled.
- A completed workout records its actual completion time.
- A workout may contain optional comments.
- Only completed workouts contribute to progress reports.

### 5.5 Workout Exercise

- Every workout exercise belongs to exactly one workout.
- Every workout exercise references exactly one exercise.
- Exercise performance is represented using aggregate sets, repetitions and weight.
- Sets and repetitions must be greater than zero.
- Weight cannot be negative.
- Exercises must have a defined sequence within a workout.
- A workout exercise may contain optional notes.

## 6. Business Domains

### Exercise Categories

- STRENGTH
- CARDIO
- FLEXIBILITY

### Muscle Groups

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

### Workout Status

- PENDING
- COMPLETED
- CANCELLED

## 7. Architectural Decisions

| ID | Decision | Rationale |
|---|---|---|
| CD-001 | Use a single Workout entity for plans and sessions. | Reusable workout templates are not required in the initial scope. |
| CD-002 | Manage authentication sessions through refresh token families. | Avoids introducing a separate session entity. |
| CD-003 | Assign one primary muscle group per exercise. | Simplifies exercise classification and reporting. |
| CD-004 | Use predefined categories, muscle groups and workout statuses. | These domains are relatively stable and will be implemented using PostgreSQL ENUM types. |
| CD-005 | Store aggregate sets, repetitions and weight. | Individual set tracking is outside the initial requirements. |
| CD-006 | Store workout comments directly within the Workout entity. | A separate comments entity is unnecessary. |
| CD-007 | Generate reports dynamically. | Avoids duplicating derived workout and performance data. |

## 8. Out of Scope

The following features are excluded from the initial conceptual model:

- Reusable workout templates
- Individual set tracking
- Multiple muscle groups per exercise
- Custom user-created exercises
- Nutrition tracking
- Running distance and duration tracking
- Social features
- Subscription management
- Separate report storage

## 9. Known Limitations

- Planned and actual workout performance are not stored separately.
- Different weights and repetitions for individual sets cannot be represented within a single workout exercise record.
- Cardio and flexibility exercises do not have dedicated duration or distance metrics.
- Muscle group analytics are limited to the primary muscle group of each exercise.

These limitations are accepted to maintain a focused initial product scope.

## 10. Conceptual ERD

The conceptual model consists of five entities:

```mermaid
erDiagram
    USER ||--o{ REFRESH_TOKEN : owns
    USER ||--o{ WORKOUT : creates
    WORKOUT ||--|{ WORKOUT_EXERCISE : contains
    EXERCISE ||--o{ WORKOUT_EXERCISE : references
```




- User
- Refresh Token
- Exercise
- Workout
- Workout Exercise

User owns Workouts and Refresh Tokens. Workout contains Workout Exercises. Each Workout Exercise references an Exercise from the predefined catalog.

## 11. Conclusion

The conceptual database model establishes the foundation for the Workout Tracker application.

The five-entity model satisfies the initial functional requirements while minimizing unnecessary complexity and maintaining flexibility for future enhancements.

The next phase is Logical Database Design, which defines entity attributes, primary keys, foreign keys, optionality and normalization.