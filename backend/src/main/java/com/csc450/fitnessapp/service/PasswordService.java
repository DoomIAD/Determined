package com.csc450.fitnessapp.service;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class PasswordService {

    private final BCryptPasswordEncoder encoder =
            new BCryptPasswordEncoder();

    //Convert plaintext to bcrypt hash
    public String hashPassword(String password) {
        return encoder.encode(password);
    }

    //Check whether the password match the database
    public boolean matches(
            String enteredPassword,
            String storedHash
    ) {
        if (enteredPassword == null || storedHash == null) {
            return false;
        }

        return encoder.matches(enteredPassword, storedHash);
    }


}
