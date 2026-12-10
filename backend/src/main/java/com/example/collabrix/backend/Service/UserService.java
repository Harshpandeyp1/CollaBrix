package com.example.collabrix.backend.Service;

import com.example.collabrix.backend.Dto.auth.UserSuggestionDto;
import com.example.collabrix.backend.Entity.UserEntity;
import com.example.collabrix.backend.Repository.UserRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class UserService {

    private static final int SUGGESTION_LIMIT = 10;

    private final UserRepo userRepo;

    public List<UserSuggestionDto> getPeopleYouMayKnow(String currentUserEmail) {
        return getPeopleYouMayKnow(currentUserEmail, null);
    }

    public List<UserSuggestionDto> getPeopleYouMayKnow(String currentUserEmail, List<Long> excludeIds) {
        UserEntity currentUser = userRepo.findByEmail(currentUserEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<UserEntity> eligibleUsers = userRepo.findSuggestedUsers(currentUser.getId());

        Set<Long> excludedSet = excludeIds == null
                ? Collections.emptySet()
                : new HashSet<>(excludeIds);

        List<UserEntity> unseenUsers = new ArrayList<>();
        List<UserEntity> previouslyShownUsers = new ArrayList<>();

        for (UserEntity user : eligibleUsers) {
            if (excludedSet.contains(user.getId())) {
                previouslyShownUsers.add(user);
            } else {
                unseenUsers.add(user);
            }
        }

        Collections.shuffle(unseenUsers);
        Collections.shuffle(previouslyShownUsers);

        List<UserEntity> selected = new ArrayList<>(SUGGESTION_LIMIT);
        for (UserEntity user : unseenUsers) {
            if (selected.size() >= SUGGESTION_LIMIT) {
                break;
            }
            selected.add(user);
        }

        for (UserEntity user : previouslyShownUsers) {
            if (selected.size() >= SUGGESTION_LIMIT) {
                break;
            }
            selected.add(user);
        }

        return selected.stream()
                .map(user -> UserSuggestionDto.builder()
                        .id(user.getId())
                        .username(user.getUsername())
                        .email(user.getEmail())
                        .fullName(user.getFullName())
                        .headline(user.getHeadline())
                        .profileImage(user.getProfileImage())
                        .build())
                .toList();
    }
}
