package com.medisync.controller;

import com.medisync.dto.ChangePasswordRequest;
import com.medisync.dto.LoginRequest;
import com.medisync.dto.LoginResponse;
import com.medisync.dto.RegisterRequest;
import com.medisync.entity.Role;
import com.medisync.entity.User;
import com.medisync.repository.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final UserRepository userRepository;

    public AuthController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }


    // =========================
    // REGISTER USER
    // =========================
    @PostMapping("/register")
    public ResponseEntity<?> register(
            @RequestBody RegisterRequest request
    ) {

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {

            Map<String, String> response = new HashMap<>();

            response.put(
                    "message",
                    "Email already registered"
            );

            return ResponseEntity
                    .badRequest()
                    .body(response);
        }


        Role role = request.getRole();

        if (role == null) {

            Map<String, String> response = new HashMap<>();

            response.put(
                    "message",
                    "Role is required"
            );

            return ResponseEntity
                    .badRequest()
                    .body(response);
        }


        User user = new User();

        user.setFullName(request.getFullName());
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword());
        user.setRole(role);


        User savedUser = userRepository.save(user);


        return ResponseEntity.ok(
                new LoginResponse(
                        "Registration successful",
                        savedUser.getId(),
                        savedUser.getFullName(),
                        savedUser.getEmail(),
                        savedUser.getRole().name()
                )
        );
    }


    // =========================
    // LOGIN USER
    // =========================
    @PostMapping("/login")
    public ResponseEntity<?> login(
            @RequestBody LoginRequest request
    ) {

        User user = userRepository
                .findByEmail(request.getEmail())
                .orElse(null);


        if (user == null) {

            Map<String, String> response = new HashMap<>();

            response.put(
                    "message",
                    "User not found"
            );

            return ResponseEntity
                    .badRequest()
                    .body(response);
        }


        if (!user.getPassword()
                .equals(request.getPassword())) {

            Map<String, String> response = new HashMap<>();

            response.put(
                    "message",
                    "Invalid password"
            );

            return ResponseEntity
                    .badRequest()
                    .body(response);
        }


        return ResponseEntity.ok(
                new LoginResponse(
                        "Login successful",
                        user.getId(),
                        user.getFullName(),
                        user.getEmail(),
                        user.getRole().name()
                )
        );
    }


    // =========================
    // UPDATE PROFILE
    // =========================
    @PutMapping("/update-profile")
    public ResponseEntity<?> updateProfile(
            @RequestBody Map<String, String> request
    ) {

        Map<String, Object> response = new HashMap<>();

        try {

            String userIdString = request.get("userId");
            String fullName = request.get("fullName");
            String email = request.get("email");


            // USER ID CHECK
            if (userIdString == null ||
                    userIdString.trim().isEmpty()) {

                response.put(
                        "message",
                        "User ID is required"
                );

                return ResponseEntity
                        .badRequest()
                        .body(response);
            }


            // FULL NAME CHECK
            if (fullName == null ||
                    fullName.trim().isEmpty()) {

                response.put(
                        "message",
                        "Full name is required"
                );

                return ResponseEntity
                        .badRequest()
                        .body(response);
            }


            // EMAIL CHECK
            if (email == null ||
                    email.trim().isEmpty()) {

                response.put(
                        "message",
                        "Email is required"
                );

                return ResponseEntity
                        .badRequest()
                        .body(response);
            }


            Long userId = Long.parseLong(
                    userIdString
            );


            // FIND USER
            User user = userRepository
                    .findById(userId)
                    .orElse(null);


            if (user == null) {

                response.put(
                        "message",
                        "User not found"
                );

                return ResponseEntity
                        .badRequest()
                        .body(response);
            }


            // CHECK EMAIL DUPLICATE
            User existingUser = userRepository
                    .findByEmail(email.trim())
                    .orElse(null);


            if (existingUser != null &&
                    !existingUser.getId().equals(userId)) {

                response.put(
                        "message",
                        "Email is already used by another account"
                );

                return ResponseEntity
                        .badRequest()
                        .body(response);
            }


            // UPDATE USER
            user.setFullName(
                    fullName.trim()
            );

            user.setEmail(
                    email.trim()
            );


            User updatedUser = userRepository.save(user);


            // SUCCESS RESPONSE
            response.put(
                    "message",
                    "Profile updated successfully"
            );

            response.put(
                    "userId",
                    updatedUser.getId()
            );

            response.put(
                    "fullName",
                    updatedUser.getFullName()
            );

            response.put(
                    "email",
                    updatedUser.getEmail()
            );

            response.put(
                    "role",
                    updatedUser.getRole().name()
            );


            return ResponseEntity.ok(response);

        } catch (NumberFormatException e) {

            response.put(
                    "message",
                    "Invalid User ID"
            );

            return ResponseEntity
                    .badRequest()
                    .body(response);

        } catch (Exception e) {

            response.put(
                    "message",
                    "Unable to update profile"
            );

            return ResponseEntity
                    .badRequest()
                    .body(response);
        }
    }


    // =========================
    // CHANGE PASSWORD
    // =========================
    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(
            @RequestBody ChangePasswordRequest request
    ) {

        Map<String, String> response = new HashMap<>();


        // USER ID CHECK
        if (request.getUserId() == null) {

            response.put(
                    "message",
                    "User ID is required"
            );

            return ResponseEntity
                    .badRequest()
                    .body(response);
        }


        // PASSWORD CHECK
        if (request.getCurrentPassword() == null ||
                request.getNewPassword() == null ||
                request.getCurrentPassword().trim().isEmpty() ||
                request.getNewPassword().trim().isEmpty()) {

            response.put(
                    "message",
                    "Current password and new password are required"
            );

            return ResponseEntity
                    .badRequest()
                    .body(response);
        }


        // NEW PASSWORD LENGTH
        if (request.getNewPassword().length() < 6) {

            response.put(
                    "message",
                    "New password must be at least 6 characters long"
            );

            return ResponseEntity
                    .badRequest()
                    .body(response);
        }


        // FIND USER
        User user = userRepository
                .findById(request.getUserId())
                .orElse(null);


        if (user == null) {

            response.put(
                    "message",
                    "User not found"
            );

            return ResponseEntity
                    .badRequest()
                    .body(response);
        }


        // VERIFY CURRENT PASSWORD
        if (!user.getPassword()
                .equals(request.getCurrentPassword())) {

            response.put(
                    "message",
                    "Current password is incorrect"
            );

            return ResponseEntity
                    .badRequest()
                    .body(response);
        }


        // SAME PASSWORD CHECK
        if (user.getPassword()
                .equals(request.getNewPassword())) {

            response.put(
                    "message",
                    "New password cannot be the same as current password"
            );

            return ResponseEntity
                    .badRequest()
                    .body(response);
        }


        // UPDATE PASSWORD
        user.setPassword(
                request.getNewPassword()
        );

        userRepository.save(user);


        response.put(
                "message",
                "Password updated successfully"
        );

        return ResponseEntity.ok(response);
    }
}