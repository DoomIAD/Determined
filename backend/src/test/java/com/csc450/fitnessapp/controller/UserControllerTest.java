package com.csc450.fitnessapp.controller;
import com.csc450.fitnessapp.model.User;
import com.csc450.fitnessapp.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    //Ensure each test has new records
    @BeforeEach
    void clearUsers(){
        userRepository.deleteAll();
    }

    //Empty table should Be good status
    @Test
    void getAllUsersReturnsEmptyList() throws Exception {
        mockMvc.perform(get("/api/users"))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));
    }

    //Looking up ID that is not in database should fail
    @Test
    void getUserByIdReturnsNotFound() throws Exception {
        mockMvc.perform(get("/api/users/999999"))
                .andExpect(status().isNotFound());
    }

    //Saved user should be returned without password
    @Test
    void getUserByIdDoesNotExposePassword() throws Exception {
        // This placeholder is test data only, not a real account password.
        User user = new User(
                "test@example.com",
                "test-placeholder-not-a-real-password",
                "Test User"
        );

        User savedUser = userRepository.save(user);

        mockMvc.perform(get("/api/users/{userId}", savedUser.getUserId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.userId").value(savedUser.getUserId()))
                .andExpect(jsonPath("$.email").value("test@example.com"))
                .andExpect(jsonPath("$.displayName").value("Test User"))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

}
