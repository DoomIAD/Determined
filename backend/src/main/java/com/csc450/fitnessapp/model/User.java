package com.csc450.fitnessapp.model;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

//user Account
//Map user object to user table
@Entity
@Table(name = "users")
public class User {

//ID for each user
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private int userId;

    //Email
    @Column(nullable = false,unique = true, length = 255)
    private String email;

    //Password
    @Column(nullable = false, length = 255)
    private String password;

    //Display name
    @Column(name = "display_name", nullable = false, length = 120)
    private String displayName;

    //Timestamp
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    //Constructor with no Arguments to support JPA
    protected User() {}

    //Argument to create new user
    public User(String email, String password, String displayName, BigDecimal heightCm, BigDecimal weight) {
        this.email = email;
        this.password = password;
        this.displayName = displayName;
    }

    public User(String email, String password, String testUser) {
        this.email = email;
        this.password = password;
        this.displayName = testUser;
    }

    //Set the timestamp for a new user
    @PrePersist
    public void onCreate() {
        if(createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public Integer getUserId() {
        return userId;
    }

    public String getEmail(){
        return email;
    }

    public void setEmail(String email){
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getDisplayName() {
        return displayName;
    }

    public void setDisplayName(String displayName) {
        this.displayName = displayName;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

}
