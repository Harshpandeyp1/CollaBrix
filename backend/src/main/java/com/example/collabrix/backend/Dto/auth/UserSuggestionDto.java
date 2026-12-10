package com.example.collabrix.backend.Dto.auth;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class UserSuggestionDto {
    private long id;
    private String username;
    private String email;
    private String fullName;
    private String headline;
    private String profileImage;
}
