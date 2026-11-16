package com.csc450.fitnessapp.repository;

import com.csc450.fitnessapp.model.UserAttribute;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserAttributeRepository extends JpaRepository<UserAttribute, Integer> {
    Optional<UserAttribute> findByUser_UserId(Integer userId);
}