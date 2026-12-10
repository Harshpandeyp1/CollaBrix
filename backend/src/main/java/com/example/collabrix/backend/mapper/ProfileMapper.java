package com.example.collabrix.backend.mapper;

import com.example.collabrix.backend.Dto.profile.profileDto;
import com.example.collabrix.backend.Dto.profile.updateprofilereq;
import com.example.collabrix.backend.Entity.UserEntity;
import com.example.collabrix.backend.util.MediaUrlResolver;
import org.springframework.stereotype.Component;

@Component
public class ProfileMapper {

    // =========================================
    // ENTITY → DTO
    // =========================================

    public static profileDto toDto(UserEntity user) {

        return profileDto.builder()
                .id(user.getId())
                .username(user.getUsername())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .headline(user.getHeadline())
                .bio(user.getBio())
                .location(user.getLocation())
                .website(user.getWebsite())
                .github(user.getGithub())
                .linkedin(user.getLinkedin())

                // Skills
                .skills(user.getSkills())

                .profileImage(MediaUrlResolver.resolve(user.getProfileImage()))
                .coverImage(MediaUrlResolver.resolve(user.getCoverImage()))
                .build();
    }

    // =========================================
    // DTO → ENTITY
    // =========================================

    public void updateEntityFromDto(
            updateprofilereq dto,
            UserEntity user
    ) {

        user.setFullName(dto.getFullName());
        user.setHeadline(dto.getHeadline());
        user.setBio(dto.getBio());
        user.setLocation(dto.getLocation());
        user.setWebsite(dto.getWebsite());
        user.setGithub(dto.getGithub());
        user.setLinkedin(dto.getLinkedin());

        // Skills
        user.setSkills(dto.getSkills());
    }
}
