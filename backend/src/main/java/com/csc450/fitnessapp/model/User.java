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
    @Column(nullable = false, unique = true, length = 255)
    private String password;

    //Display name
    @Column(nullable = false, unique = true, length = 255)
    private String displayName;

    //User Height in cm
    @Column(name = "height_cm", precision = 5, scale = 2)
    private BigDecimal heightCm;

    //User Weight
    @Column(precision = 6, scale = 2)
    private BigDecimal weight;

    //Gender
    @Column(length = 20)
    private String gender;

    //Target Weight
    @Column(name = "goal_weight", precision =6, scale =2)
    private BigDecimal goalWeight;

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
    public BigDecimal getHeightCm() {
        return heightCm;
    }

    public void setHeightCm(BigDecimal heightCm) {
        this.heightCm = heightCm;
    }

    public BigDecimal getWeight() {
        return weight;
    }

    public void setWeight(BigDecimal weight) {
        this.weight = weight;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public BigDecimal getGoalWeight() {
        return goalWeight;
    }

    public void setGoalWeight(BigDecimal goalWeight) {
        this.goalWeight = goalWeight;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

}
