package com.csc450.fitnessapp.service;
import com.csc450.fitnessapp.model.User;
import com.csc450.fitnessapp.repository.UserRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
import com.csc450.fitnessapp.dto.RegisterRequest;

@Service
public class UserService {

    private final UserRepository userRepository;
    //Create password service
    private final PasswordService passwordService;
    //Constructor
    public UserService(UserRepository userRepository, PasswordService passwordService) {
        this.userRepository = userRepository;
        this.passwordService = passwordService;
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

}
