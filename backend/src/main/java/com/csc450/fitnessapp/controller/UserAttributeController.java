package com.csc450.fitnessapp.controller;

import com.csc450.fitnessapp.dto.UserAttributeResponse;
import com.csc450.fitnessapp.service.UserAttributeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
public class UserAttributeController {

    @Autowired
    private UserAttributeService userAttributeService;

    // Endpoint to create or update user attributes
    @PostMapping("/CreateOrUpdateAttribute")
    public ResponseEntity<UserAttributeResponse> saveOrUpdateAttributes(
            @RequestBody UserAttributeResponse attributeDto) {

        int userId = attributeDto.getUserId();
        UserAttributeResponse savedAttributes = userAttributeService.saveOrUpdateAttributes(userId, attributeDto);
        return ResponseEntity.ok(savedAttributes);
    }
}