package com.csc450.fitnessapp.dto;
import com.csc450.fitnessapp.model.User;
import java.math.BigDecimal;
import java.time.LocalDateTime;

//Define a User
public class UserResponse {

    private final Integer userId;
    private final String email;
    private final String displayName;

    private final LocalDateTime createdAt;

    //Create the API Response
    public UserResponse(User user){
        this.userId = user.getUserId();
        this.email = user.getEmail();
        this.displayName = user.getDisplayName();

        this.createdAt = user.getCreatedAt();
    }

    public Integer getUserId() {
        return userId;
    }

    public String getEmail() {
        return email;
    }

    public String getDisplayName() {
        return displayName;
    }


    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

}
