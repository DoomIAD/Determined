package com.csc450.fitnessapp.controller;
import com.csc450.fitnessapp.dto.UserFullSyncResponse;
import com.csc450.fitnessapp.dto.UserResponse;
import com.csc450.fitnessapp.model.User;
import com.csc450.fitnessapp.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }


    //Return all users
    @GetMapping
    public List<UserResponse> getAllUsers() {
        return userService.getAllUsers().stream().map(UserResponse::new).toList();
    }

    //Return User by ID
    @GetMapping("/{userId}")
    public ResponseEntity<UserResponse> getUserById(@PathVariable Integer userId) {
        return userService.getUserById(userId).map(user -> ResponseEntity.ok(new UserResponse(user))).orElseGet(() -> ResponseEntity.notFound().build());
    }

    // return user info
    @GetMapping("/GetFullSyncData/users/{userId}")
    public ResponseEntity<UserFullSyncResponse> getFullSyncData(@PathVariable Integer userId) {
        return ResponseEntity.ok(userService.getFullSyncDataForUser(userId));
    }
}

