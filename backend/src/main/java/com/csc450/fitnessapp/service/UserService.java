package com.csc450.fitnessapp.service;
import com.csc450.fitnessapp.model.User;
import com.csc450.fitnessapp.repository.UserRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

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
}
