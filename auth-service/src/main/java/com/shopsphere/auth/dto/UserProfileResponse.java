package com.shopsphere.auth.dto;

import java.util.UUID;

public record UserProfileResponse(
        UUID userId,
        String firstName,
        String lastName,
        String email,
        String phone,
        String role
) {}
