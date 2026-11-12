package com.csc450.fitnessapp.service;

import com.csc450.fitnessapp.dto.UserAttributeResponse;
import com.csc450.fitnessapp.model.User;
import com.csc450.fitnessapp.model.UserAttribute;
import com.csc450.fitnessapp.repository.UserAttributeRepository;
import com.csc450.fitnessapp.repository.UserRepository; // Make sure to import your User repository
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UserAttributeService {

    @Autowired
    private UserAttributeRepository userAttributeRepository;

    @Autowired
    private UserRepository userRepository; 

    public UserAttributeResponse saveOrUpdateAttributes(int userId, UserAttributeResponse dto) {
        // find user by userId
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User Not Found: " + userId));

        // find existing UserAttribute or create a new one
        UserAttribute attribute = userAttributeRepository.findById(userId)
                .orElse(new UserAttribute());

        // set the user to the attribute and update the fields
        attribute.setUser(user); 
        attribute.setBirthdate(dto.getBirthdate());
        attribute.setGender(dto.getGender());
        attribute.setHeightCm(dto.getHeightCm());
        attribute.setWeightKg(dto.getWeightKg());
        attribute.setNeckCircumference(dto.getNeckCircumference());
        attribute.setWaistCircumference(dto.getWaistCircumference());
        attribute.setGoalWeight(dto.getGoalWeight());

        UserAttribute saved = userAttributeRepository.save(attribute);

        return new UserAttributeResponse(
                saved.getUserId(),
                saved.getBirthdate(),
                saved.getGender(),
                saved.getHeightCm(),
                saved.getWeightKg(),
                saved.getNeckCircumference(),
                saved.getWaistCircumference(),
                saved.getGoalWeight()
        );
    }
}