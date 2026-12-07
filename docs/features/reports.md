# Reports and Progress Analytics

**Project:** Workout Tracker  
**Epic:** 04 — Reports and Progress Analytics  
**Status:** Designed — Implementation Pending  
**Version:** 1.0

## 1. Overview

The Reports module allows users to analyze past workouts, monitor exercise performance and track fitness progress over time.

Reports are generated dynamically from completed workouts using PostgreSQL queries and aggregation functions.

## 2. Functional Requirements

Users must be able to:

- View previously completed workouts.
- View overall workout statistics.
- Track individual exercise progression.
- Monitor maximum lifted weight.
- Analyze training volume by muscle group.
- Track workout frequency.
- Filter reports by date range.

## 3. User Stories

| ID | User Story |
|---|---|
| REP-001 | As a user, I want to view my completed workout history. |
| REP-002 | As a user, I want to view my overall workout statistics. |
| REP-003 | As a user, I want to track my performance for individual exercises. |
| REP-004 | As a user, I want to identify my maximum recorded weight for each exercise. |
| REP-005 | As a user, I want to analyze training volume by muscle group. |
| REP-006 | As a user, I want to track my workout frequency. |
| REP-007 | As a user, I want to filter reports by date range. |

## 4. API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/workouts?status=COMPLETED | Completed workout history |
| GET | /api/reports/summary | Overall workout statistics |
| GET | /api/reports/exercises/:exerciseId/progress | Individual exercise progression |
| GET | /api/reports/muscle-volume | Muscle group training volume |
| GET | /api/reports/frequency | Workout frequency |

All endpoints require authentication.

## 5. Report Filters

| Parameter | Required | Description |
|---|---|---|
| from | No | Start date in YYYY-MM-DD format |
| to | No | End date in YYYY-MM-DD format |
| timezone | No | IANA time zone; defaults to UTC |
| groupBy | No | day, week or month; frequency endpoint only |

### Validation Rules

- Dates must be valid.
- The start date cannot be later than the end date.
- Time zones must be valid IANA time zones.
- Frequency grouping defaults to week.
- Date filters apply to completed_at.
- The start date is inclusive.
- The end date includes the entire specified calendar day.
- If no dates are provided, reports include all available completed workout history.

## 6. Workout Summary

### Endpoint

GET /api/reports/summary

### Response Attributes

| Attribute | Description |
|---|---|
| totalWorkouts | Number of completed workouts |
| totalExercises | Number of exercise occurrences |
| uniqueExercises | Number of distinct exercises performed |
| totalSets | Total completed sets |
| totalReps | Total completed repetitions |
| totalVolumeKg | Total recorded training volume |

### Calculations

- Total workouts = COUNT of distinct completed workouts.
- Total exercises = COUNT of workout exercise records.
- Unique exercises = COUNT of distinct exercise identifiers.
- Total sets = SUM(sets).
- Total repetitions = SUM(sets × reps).
- Total volume = SUM(sets × reps × weight_kg).

## 7. Exercise Progression

### Endpoint

GET /api/reports/exercises/:exerciseId/progress

### Response Attributes

| Attribute | Description |
|---|---|
| exerciseId | Exercise identifier |
| exerciseName | Exercise name |
| sessionsCount | Number of distinct completed workouts containing the exercise |
| maxWeightKg | Maximum recorded weight |
| totalSets | Total sets performed |
| totalReps | Total repetitions performed |
| totalVolumeKg | Total training volume |
| progression | Chronological exercise performance history |

### Progression Attributes

| Attribute | Description |
|---|---|
| workoutId | Associated workout identifier |
| completedAt | Actual workout completion timestamp |
| maxWeightKg | Maximum recorded weight in the workout |
| totalSets | Sets performed in the workout |
| totalReps | Repetitions performed in the workout |
| volumeKg | Training volume in the workout |

Multiple occurrences of the same exercise within one workout are aggregated into a single progression entry.

Progression records are sorted chronologically.

## 8. Muscle Group Volume

### Endpoint

GET /api/reports/muscle-volume

### Response Attributes

| Attribute | Description |
|---|---|
| muscleGroup | Primary muscle group |
| totalSets | Total sets performed |
| totalReps | Total repetitions performed |
| totalVolumeKg | Total training volume |

Results are grouped by the primary muscle group defined in the exercise catalog.

Each exercise contributes to exactly one muscle group.

## 9. Workout Frequency

### Endpoint

GET /api/reports/frequency

### Supported Grouping

- Daily
- Weekly
- Monthly

### Response Attributes

| Attribute | Description |
|---|---|
| periodStart | Beginning of the reporting period |
| workoutsCount | Number of completed workouts |
| totalSets | Total sets performed |
| totalReps | Total repetitions performed |
| totalVolumeKg | Total training volume |

Weekly periods begin on Monday.

Periods without completed workouts return zero values within the effective reporting range.

## 10. Database Dependencies

| Table | Responsibility |
|---|---|
| workouts | Workout ownership, completion status and timestamps |
| workout_exercises | Sets, repetitions and weights |
| exercises | Exercise information and muscle group classification |

No separate reports table is required.

## 11. Business Rules

- Only completed workouts contribute to reports.
- Reports must be scoped to the authenticated user.
- Reports use actual completion timestamps.
- Pending and cancelled workouts must be excluded.
- Deleted workouts must not contribute to reports.
- Reports reflect the currently stored workout performance.
- Bodyweight exercises contribute to sets and repetitions even when recorded weight is zero.
- Training volume represents recorded external load, not total physiological workload.
- Maximum recorded weight must not be interpreted as a calculated one-repetition maximum.

## 12. Error Handling

| Status Code | Description |
|---|---|
| 200 | Report generated successfully |
| 400 | Invalid filters or exercise identifier format |
| 401 | Missing or invalid authentication |
| 404 | Requested exercise does not exist |
| 500 | Unexpected server error |

An empty reporting period returns HTTP 200 with zero-valued summary metrics or empty collections, as appropriate.

## 13. Security Requirements

- Authentication is mandatory.
- Every report query must enforce user ownership.
- SQL queries must be parameterized.
- User identifiers must be obtained from the authenticated request.
- Clients must not be allowed to query another user's workout data.

## 14. Performance Strategy

- Generate reports using PostgreSQL aggregation functions.
- Use indexed workout ownership and completion timestamps.
- Use indexed exercise identifiers.
- Avoid unnecessary database queries.
- Avoid duplicate counting when joining workouts and workout exercises.
- Introduce caching or materialized views only when performance measurements justify them.

## 15. Testing Requirements

- Report generation with no workout history.
- Report generation with completed workouts.
- Exclusion of pending workouts.
- Exclusion of cancelled workouts.
- Exclusion of deleted workouts.
- Date-range filtering.
- Time-zone boundary handling.
- Correct training volume calculation.
- Correct maximum weight calculation.
- Multiple occurrences of the same exercise.
- Daily, weekly and monthly grouping.
- Invalid filter handling.
- Unauthorized request handling.
- Cross-user data isolation.

## 16. Acceptance Criteria

- All report endpoints require authentication.
- Report calculations are accurate.
- Reports include only the authenticated user's completed workouts.
- Date filters work correctly.
- Exercise progression is chronological.
- Empty results are handled consistently.
- All report endpoints are documented in OpenAPI.
- Unit and integration tests pass.

## 17. Out of Scope

- PDF and CSV report exports
- AI-generated fitness recommendations
- Nutrition analytics
- Running and cardio duration analytics
- Estimated one-repetition maximum
- Individual set progression
- Secondary muscle group analytics
- Scheduled report generation
- Precomputed report storage

## 18. Implementation Strategy

The Reports module will be implemented using Vertical Slice Development.

Database queries → Repository → Service → Controller → Routes → UI → Tests → Documentation → Commit

Implementation begins after the Workout Management epic is completed.