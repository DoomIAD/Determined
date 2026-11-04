package com.csc450.fitnessapp.service;

import com.csc450.fitnessapp.model.User;
import com.csc450.fitnessapp.model.UserAttribute;
import com.csc450.fitnessapp.model.Workout;
import com.csc450.fitnessapp.repository.UserRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import com.csc450.fitnessapp.dto.RegisterRequest;
import com.csc450.fitnessapp.dto.ScheduleResponse;
import com.csc450.fitnessapp.dto.UserAttributeResponse;
import com.csc450.fitnessapp.dto.UserFullSyncResponse;
import com.csc450.fitnessapp.dto.WeightEntryResponse;
import com.csc450.fitnessapp.dto.WorkoutExerciseResponse;
import com.csc450.fitnessapp.dto.WorkoutResponse;
import com.csc450.fitnessapp.dto.WorkoutSetResponse;
import com.csc450.fitnessapp.repository.ScheduleRepository;
import com.csc450.fitnessapp.repository.UserAttributeRepository;
import com.csc450.fitnessapp.repository.WorkoutRepository;

import java.util.Map;
import java.util.function.Function;

@Service
public class UserService {

    private final UserRepository userRepository;
    // Create password service
    private final PasswordService passwordService;

    // new service for data sync func
    private final WorkoutRepository workoutRepository;
    private final UserAttributeRepository userAttributeRepository;
    private final ScheduleRepository scheduleRepository;
    private final WorkoutExerciseService workoutExerciseService;
    private final WorkoutSetService workoutSetService;
    private final WeightEntryService weightEntryService;

    // Constructor
    public UserService(UserRepository userRepository, PasswordService passwordService,
            UserAttributeRepository userAttributeRepository,
            WorkoutRepository workoutRepository, ScheduleRepository scheduleRepository,
            WorkoutExerciseService workoutExerciseService,
            WorkoutSetService workoutSetService,
            WeightEntryService weightEntryService) {
        this.userRepository = userRepository;
        this.passwordService = passwordService;
        this.userAttributeRepository = userAttributeRepository;
        this.workoutRepository = workoutRepository;
        this.scheduleRepository = scheduleRepository;
        this.workoutExerciseService = workoutExerciseService;
        this.workoutSetService = workoutSetService;
        this.weightEntryService = weightEntryService;
    }
    //return all the users in database.
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    //Find a User by ID
    public Optional<User> getUserById(int id) {
        return userRepository.findById(id);
    }

    //Find user by email
    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    //Create a new user account
    public User createUser(User user) {
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new IllegalArgumentException("Email already exists!");
        }

        return userRepository.save(user);
    }

    //method to verify email and password
    // Verify a user's email and password.
    public Optional<User> authenticate(String email, String password) {
        if (email == null || password == null) {
            return Optional.empty();
        }

        return userRepository.findByEmail(email)
                .filter(user -> passwordService.matches(
                        password,
                        user.getPassword()
                ));
    }


    // Register a new user with a securely hashed password.
    public User registerUser(RegisterRequest request) {

        if (request == null ||
                request.firstName() == null ||
                request.lastName() == null ||
                request.email() == null ||
                request.username() == null ||
                request.password() == null) {
            throw new IllegalArgumentException("All registration fields are required.");
        }

        String firstName = request.firstName().trim();
        String lastName = request.lastName().trim();
        String email = request.email().trim().toLowerCase(java.util.Locale.ROOT);
        String username = request.username().trim();
        String password = request.password();

        if (firstName.isEmpty() || lastName.isEmpty() ||
                email.isEmpty() || username.isEmpty() || password.isEmpty()) {
            throw new IllegalArgumentException("All registration fields are required.");
        }

        if (!email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) {
            throw new IllegalArgumentException("Enter a valid email address.");
        }

        if (email.length() > 255 || username.length() > 120) {
            throw new IllegalArgumentException("Email or username is too long.");
        }

        if (password.length() < 8) {
            throw new IllegalArgumentException("Password must be at least 8 characters.");
        }

        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("An account with this email already exists.");
        }

        // The current schema stores the username as displayName.
        String hashedPassword = passwordService.hashPassword(password);

        User newUser = new User(email, hashedPassword, username);

        return userRepository.save(newUser);
    }

    // recieve user attributes
    public UserAttributeResponse getUserAttributes(Integer userId) {
        UserAttribute attr = userAttributeRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Attributes not found for user: " + userId));

        return new UserAttributeResponse(
                attr.getUserId(),
                attr.getBirthdate(),
                attr.getGender(),
                attr.getHeightCm(),
                attr.getNeckCircumference(),
                attr.getWaistCircumference(),
                attr.getGoalWeight());
    }

    // get all users info
    public UserFullSyncResponse getFullSyncDataForUser(int userId) {
        // get user attributes
        UserAttributeResponse userAttributes = userAttributeRepository.findById(userId)
                .map(attr -> new UserAttributeResponse(
                        attr.getUserId(),
                        attr.getBirthdate(),
                        attr.getGender(),
                        attr.getHeightCm(),
                        attr.getNeckCircumference(),
                        attr.getWaistCircumference(),
                        attr.getGoalWeight()))
                .orElse(null);

        // get user weight entries
        List<WeightEntryResponse> weightEntries = weightEntryService.getAllWeightEntry(userId);

        // get all user schedules and map them
        Map<Integer, ScheduleResponse> scheduleMap = scheduleRepository.findByUserId(userId)
                .stream()
                .map(ScheduleResponse::new)
                .collect(Collectors.toMap(
                        ScheduleResponse::getScheduleId,
                        Function.identity(),
                        (existing, replacement) -> existing));

        // get users workouts
        List<Workout> userWorkouts = workoutRepository.findByUserId(userId);

        // map workouts to WorkoutWithDetailsDto
        List<UserFullSyncResponse.WorkoutWithDetailsDto> workoutDtos = userWorkouts.stream().map(workout -> {
            int workoutId = workout.getWorkoutId();

            WorkoutResponse workoutResponse = new WorkoutResponse(workout);

            ScheduleResponse scheduleResponse = workout.getScheduleId() != null
                    ? scheduleMap.get(workout.getScheduleId())
                    : null;

            List<WorkoutExerciseResponse> exerciseResponses = workoutExerciseService.getExercisesByWorkoutId(workoutId);

            List<UserFullSyncResponse.ExerciseWithSetsDto> exerciseDtoList = exerciseResponses.stream()
                    .map(exerciseRes -> {
                        int exerciseId = exerciseRes.getExerciseId();

                        List<WorkoutSetResponse> setResponses = workoutSetService.getSetsByWorkoutAndExercise(workoutId,
                                exerciseId);

                        return new UserFullSyncResponse.ExerciseWithSetsDto(exerciseRes, setResponses);
                    }).collect(Collectors.toList());

            return new UserFullSyncResponse.WorkoutWithDetailsDto(workoutResponse, scheduleResponse, exerciseDtoList);
        }).collect(Collectors.toList());

        return new UserFullSyncResponse(userId, userAttributes, weightEntries, workoutDtos);
    }
}
