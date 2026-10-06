INSERT INTO users
    (user_id, email, password, display_name,
     height_cm, weight, gender, goal_weight)
VALUES
    (9001, 'john.doe@example.test', 'DEV_ONLY_NO_LOGIN',
     'John Doe', 180.50, 82.50, 'Male', 78.00),

    (9002, 'jane.smith@example.test', 'DEV_ONLY_NO_LOGIN',
     'Jane Smith', 165.00, 61.00, 'Female', 58.00),

    (9003, 'michael.johnson@example.test', 'DEV_ONLY_NO_LOGIN',
     'Michael Johnson', 188.00, 95.00, 'Male', 88.00),

    (9004, 'emily.davis@example.test', 'DEV_ONLY_NO_LOGIN',
     'Emily Davis', 170.00, 68.00, 'Female', 65.00),

    (9005, 'alex.taylor@example.test', 'DEV_ONLY_NO_LOGIN',
     'Alex Taylor', 175.00, 74.00, 'Other', 72.00)
ON DUPLICATE KEY UPDATE
    display_name = VALUES(display_name),
    height_cm = VALUES(height_cm),
    weight = VALUES(weight),
    gender = VALUES(gender),
    goal_weight = VALUES(goal_weight);


-- 2. EXERCISE LIBRARY
-- ------------------------------------------------------------
INSERT INTO exercises
    (exercise_id, name, muscle_group, equipment, instructions)
VALUES
    (9001, 'Barbell Bench Press', 'Chest', 'Barbell',
     'Lower the bar with control and press upward.'),

    (9002, 'Push-Up', 'Chest', 'Bodyweight',
     'Keep your body straight and lower your chest.'),

    (9003, 'Incline Dumbbell Press', 'Chest', 'Dumbbells',
     'Press the dumbbells upward from an inclined bench.'),

    (9004, 'Barbell Squat', 'Legs', 'Barbell',
     'Keep your chest upright and squat with control.'),

    (9005, 'Leg Press', 'Legs', 'Machine',
     'Lower the platform with control and press upward.'),

    (9006, 'Walking Lunge', 'Legs', 'Bodyweight',
     'Step forward and lower your back knee.'),

    (9007, 'Romanian Deadlift', 'Hamstrings', 'Barbell',
     'Hinge at the hips while keeping your back neutral.'),

    (9008, 'Conventional Deadlift', 'Back', 'Barbell',
     'Brace your core and lift the bar from the floor.'),

    (9009, 'Lat Pulldown', 'Back', 'Cable Machine',
     'Pull the bar toward your upper chest.'),

    (9010, 'Seated Cable Row', 'Back', 'Cable Machine',
     'Pull the handle toward your torso.'),

    (9011, 'Overhead Press', 'Shoulders', 'Barbell',
     'Press the bar overhead with your core braced.'),

    (9012, 'Lateral Raise', 'Shoulders', 'Dumbbells',
     'Raise your arms outward to shoulder height.'),

    (9013, 'Biceps Curl', 'Biceps', 'Dumbbells',
     'Curl the weights without swinging.'),

    (9014, 'Triceps Pushdown', 'Triceps', 'Cable Machine',
     'Extend your elbows while keeping your arms steady.'),

    (9015, 'Plank', 'Core', 'Bodyweight',
     'Maintain a straight body with your core engaged.'),

    (9016, 'Crunch', 'Core', 'Bodyweight',
     'Lift your shoulders using your abdominal muscles.'),

    (9017, 'Calf Raise', 'Calves', 'Bodyweight',
     'Raise your heels and lower them slowly.'),

    (9018, 'Dumbbell Shoulder Press', 'Shoulders', 'Dumbbells',
     'Press the dumbbells overhead with control.'),

    (9019, 'Hammer Curl', 'Biceps', 'Dumbbells',
     'Curl the dumbbells with your palms facing inward.'),

    (9020, 'Glute Bridge', 'Glutes', 'Bodyweight',
     'Lift your hips while keeping your core engaged.')
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    muscle_group = VALUES(muscle_group),
    equipment = VALUES(equipment),
    instructions = VALUES(instructions);


-- 3. SAMPLE WORKOUTS
-- ------------------------------------------------------------
INSERT INTO workouts
    (workout_id, user_id, name, description)
VALUES
    (9001, 9001, 'Push Day',
     'Chest, shoulders and triceps.'),

    (9002, 9001, 'Pull Day',
     'Back and biceps.'),

    (9003, 9002, 'Lower Body',
     'Legs and glutes.'),

    (9004, 9002, 'Upper Body',
     'Chest, back and shoulders.'),

    (9005, 9003, 'Strength Day',
     'Compound strength exercises.'),

    (9006, 9003, 'Back and Biceps',
     'Back and arm exercises.'),

    (9007, 9004, 'Full Body',
     'A balanced full-body workout.'),

    (9008, 9004, 'Core Workout',
     'Core-focused training.'),

    (9009, 9005, 'Beginner Workout',
     'A simple introductory workout.'),

    (9010, 9005, 'Leg Day',
     'Lower-body strength training.')
ON DUPLICATE KEY UPDATE
    user_id = VALUES(user_id),
    name = VALUES(name),
    description = VALUES(description);


-- 4. WORKOUT / EXERCISE RELATIONSHIPS
-- ------------------------------------------------------------
INSERT INTO workout_exercises
    (workout_id, exercise_id, sort_order,
     sets_target, reps_target)
VALUES
    (9001, 9001, 1, 4, 8),
    (9001, 9003, 2, 3, 10),
    (9001, 9014, 3, 3, 12),

    (9002, 9009, 1, 4, 10),
    (9002, 9010, 2, 3, 10),
    (9002, 9013, 3, 3, 12),

    (9003, 9004, 1, 4, 8),
    (9003, 9006, 2, 3, 12),
    (9003, 9020, 3, 3, 15),

    (9004, 9002, 1, 3, 12),
    (9004, 9009, 2, 3, 10),
    (9004, 9018, 3, 3, 10),

    (9005, 9004, 1, 5, 5),
    (9005, 9008, 2, 5, 5),
    (9005, 9001, 3, 5, 5),

    (9006, 9009, 1, 4, 10),
    (9006, 9010, 2, 3, 10),
    (9006, 9019, 3, 3, 12),

    (9007, 9002, 1, 3, 12),
    (9007, 9006, 2, 3, 12),
    (9007, 9015, 3, 3, 30),

    (9008, 9015, 1, 3, 30),
    (9008, 9016, 2, 3, 15),
    (9008, 9020, 3, 3, 15),

    (9009, 9002, 1, 3, 10),
    (9009, 9004, 2, 3, 10),
    (9009, 9015, 3, 3, 20),

    (9010, 9004, 1, 4, 8),
    (9010, 9005, 2, 3, 12),
    (9010, 9017, 3, 3, 15)
ON DUPLICATE KEY UPDATE
    sort_order = VALUES(sort_order),
    sets_target = VALUES(sets_target),
    reps_target = VALUES(reps_target);