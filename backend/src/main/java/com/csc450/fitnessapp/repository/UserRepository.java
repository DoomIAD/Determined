package com.csc450.fitnessapp.repository;

import com.csc450.fitnessapp.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

//Create database operations for user
public interface UserRepository extends JpaRepository<User,Integer> {

    //Find user by email
    Optional<User> findByEmail(String email);
    //verify is the user already exist
    boolean existsByEmail(String email);

}
