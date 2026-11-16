package com.csc450.fitnessapp.service;

import com.csc450.fitnessapp.dto.UserAttributeResponse;
import com.csc450.fitnessapp.model.User;
import com.csc450.fitnessapp.model.UserAttribute;
import com.csc450.fitnessapp.repository.UserAttributeRepository;
import com.csc450.fitnessapp.repository.UserRepository; // Make sure to import your User repository

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserAttributeService {

    @Autowired
    private UserAttributeRepository userAttributeRepository;

    @Autowired
    private UserRepository userRepository; 

public UserAttributeResponse saveOrUpdateAttributes(int userId, UserAttributeResponse dto) {
        // find the user by userId, throw exception if not found
    User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User Not Found: " + userId));

//    see if user attribute exists, if not create a new one
    UserAttribute attribute = userAttributeRepository.findByUser_UserId(userId)
            .orElseGet(() -> {
                UserAttribute newAttr = new UserAttribute();
                newAttr.setUser(user); 
                return newAttr;
            });

    // update the attribute fields with the values
    attribute.setUser(user); 
    attribute.setBirthdate(dto.getBirthdate());
    attribute.setGender(dto.getGender());
    attribute.setHeightCm(dto.getHeightCm());
    attribute.setWeightKg(dto.getWeightKg());
    attribute.setNeckCircumference(dto.getNeckCircumference());
    attribute.setWaistCircumference(dto.getWaistCircumference());
    attribute.setGoalWeight(dto.getGoalWeight());

    UserAttribute saved = userAttributeRepository.save(attribute);

    // send back a response with the saved values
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