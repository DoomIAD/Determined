package com.csc450.fitnessapp.service;
import com.csc450.fitnessapp.model.User;
import com.csc450.fitnessapp.repository.UserRepository;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    //Constructor
    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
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
}
