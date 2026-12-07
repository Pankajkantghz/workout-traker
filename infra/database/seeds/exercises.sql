INSERT INTO exercises (name, description, category, muscle_group)
VALUES

-- Chest
('Bench Press', 'Barbell flat bench press', 'STRENGTH', 'CHEST'),
('Incline Bench Press', 'Incline barbell bench press', 'STRENGTH', 'CHEST'),
('Dumbbell Bench Press', 'Flat dumbbell bench press', 'STRENGTH', 'CHEST'),
('Incline Dumbbell Press', 'Incline dumbbell chest press', 'STRENGTH', 'CHEST'),
('Cable Fly', 'Cable chest fly', 'STRENGTH', 'CHEST'),
('Push Up', 'Bodyweight push up', 'STRENGTH', 'CHEST'),

-- Back
('Deadlift', 'Conventional barbell deadlift', 'STRENGTH', 'BACK'),
('Barbell Row', 'Bent over barbell row', 'STRENGTH', 'BACK'),
('Dumbbell Row', 'Single arm dumbbell row', 'STRENGTH', 'BACK'),
('Pull Up', 'Bodyweight pull up', 'STRENGTH', 'BACK'),
('Lat Pulldown', 'Cable lat pulldown', 'STRENGTH', 'BACK'),
('Seated Cable Row', 'Seated cable row', 'STRENGTH', 'BACK'),

-- Legs
('Back Squat', 'Barbell back squat', 'STRENGTH', 'LEGS'),
('Front Squat', 'Barbell front squat', 'STRENGTH', 'LEGS'),
('Leg Press', 'Machine leg press', 'STRENGTH', 'LEGS'),
('Romanian Deadlift', 'Barbell Romanian deadlift', 'STRENGTH', 'LEGS'),
('Leg Extension', 'Machine leg extension', 'STRENGTH', 'LEGS'),
('Leg Curl', 'Machine hamstring curl', 'STRENGTH', 'LEGS'),
('Bulgarian Split Squat', 'Single leg split squat', 'STRENGTH', 'LEGS'),
('Calf Raise', 'Standing calf raise', 'STRENGTH', 'LEGS'),
('Lunge', 'Forward lunge', 'STRENGTH', 'LEGS'),

-- Shoulders
('Overhead Press', 'Standing barbell overhead press', 'STRENGTH', 'SHOULDERS'),
('Dumbbell Shoulder Press', 'Dumbbell overhead press', 'STRENGTH', 'SHOULDERS'),
('Lateral Raise', 'Dumbbell lateral raise', 'STRENGTH', 'SHOULDERS'),
('Front Raise', 'Dumbbell front raise', 'STRENGTH', 'SHOULDERS'),
('Face Pull', 'Cable face pull', 'STRENGTH', 'SHOULDERS'),
('Reverse Fly', 'Rear delt fly', 'STRENGTH', 'SHOULDERS'),

-- Biceps
('Barbell Curl', 'Standing barbell biceps curl', 'STRENGTH', 'BICEPS'),
('Dumbbell Curl', 'Standing dumbbell curl', 'STRENGTH', 'BICEPS'),
('Hammer Curl', 'Neutral grip dumbbell curl', 'STRENGTH', 'BICEPS'),
('Preacher Curl', 'Supported biceps curl', 'STRENGTH', 'BICEPS'),

-- Triceps
('Triceps Pushdown', 'Cable triceps pushdown', 'STRENGTH', 'TRICEPS'),
('Skull Crusher', 'Lying triceps extension', 'STRENGTH', 'TRICEPS'),
('Overhead Triceps Extension', 'Overhead triceps extension', 'STRENGTH', 'TRICEPS'),
('Close Grip Bench Press', 'Close grip barbell press', 'STRENGTH', 'TRICEPS'),

-- Forearms
('Wrist Curl', 'Forearm wrist flexion', 'STRENGTH', 'FOREARMS'),
('Reverse Wrist Curl', 'Forearm wrist extension', 'STRENGTH', 'FOREARMS'),

-- Core
('Crunch', 'Abdominal crunch', 'STRENGTH', 'CORE'),
('Hanging Leg Raise', 'Hanging abdominal leg raise', 'STRENGTH', 'CORE'),
('Russian Twist', 'Rotational core exercise', 'STRENGTH', 'CORE'),
('Ab Wheel Rollout', 'Abdominal wheel rollout', 'STRENGTH', 'CORE'),

-- Full body
('Clean and Jerk', 'Olympic weightlifting movement', 'STRENGTH', 'FULL_BODY'),
('Snatch', 'Olympic weightlifting movement', 'STRENGTH', 'FULL_BODY'),
('Power Clean', 'Explosive barbell clean', 'STRENGTH', 'FULL_BODY'),
('Kettlebell Swing', 'Explosive kettlebell hip hinge', 'STRENGTH', 'FULL_BODY'),

-- Cardio
('Jumping Jack', 'Bodyweight jumping exercise', 'CARDIO', 'FULL_BODY'),
('Burpee', 'Full body conditioning exercise', 'CARDIO', 'FULL_BODY'),
('Mountain Climber', 'Dynamic conditioning exercise', 'CARDIO', 'CORE'),

-- Flexibility
('Hamstring Stretch', 'Hamstring flexibility exercise', 'FLEXIBILITY', 'LEGS'),
('Quadriceps Stretch', 'Quadriceps flexibility exercise', 'FLEXIBILITY', 'LEGS'),
('Chest Stretch', 'Chest flexibility exercise', 'FLEXIBILITY', 'CHEST'),
('Shoulder Stretch', 'Shoulder flexibility exercise', 'FLEXIBILITY', 'SHOULDERS'),
('Cobra Stretch', 'Spinal extension stretch', 'FLEXIBILITY', 'CORE')

ON CONFLICT (name) DO NOTHING;