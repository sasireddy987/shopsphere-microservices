package com.shopsphere.auth.dto;

import java.util.UUID;

public record AuthResponse(

    String message,
    UUID userId,
    String firstName,
    String lastName,
    String email,
    String role,
    String accessToken,
    String tokenType

) {}
