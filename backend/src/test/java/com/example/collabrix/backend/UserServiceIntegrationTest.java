package com.example.collabrix.backend;

import com.example.collabrix.backend.Dto.auth.UserSuggestionDto;
import com.example.collabrix.backend.Entity.ConnectionEntity;
import com.example.collabrix.backend.Entity.UserEntity;
import com.example.collabrix.backend.Enum.ConnectionStatus;
import com.example.collabrix.backend.Repository.ConnectionRepo;
import com.example.collabrix.backend.Repository.UserRepo;
import com.example.collabrix.backend.Service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
@Transactional
class UserServiceIntegrationTest {

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private ConnectionRepo connectionRepo;

    @Test
    void returnsUpToTenEligibleUsersAndPrioritizesUnseenOnRefresh() {
        UserEntity currentUser = userRepo.save(UserEntity.builder()
                .username("current_user")
                .email("current@example.com")
                .password("password")
                .fullName("Current User")
                .build());

        UserEntity connectedUser = userRepo.save(UserEntity.builder()
                .username("connected_user")
                .email("connected@example.com")
                .password("password")
                .build());

        UserEntity pendingUser = userRepo.save(UserEntity.builder()
                .username("pending_user")
                .email("pending@example.com")
                .password("password")
                .build());

        connectionRepo.save(ConnectionEntity.builder()
                .sender(currentUser)
                .receiver(connectedUser)
                .status(ConnectionStatus.ACCEPTED)
                .build());

        connectionRepo.save(ConnectionEntity.builder()
                .sender(pendingUser)
                .receiver(currentUser)
                .status(ConnectionStatus.PENDING)
                .build());

        List<UserEntity> eligibleUsers = new ArrayList<>();
        for (int i = 1; i <= 15; i++) {
            eligibleUsers.add(userRepo.save(UserEntity.builder()
                    .username("candidate_" + i)
                    .email("candidate_" + i + "@example.com")
                    .password("password")
                    .fullName("Candidate " + i)
                    .headline("Builder " + i)
                    .build()));
        }

        List<UserSuggestionDto> firstBatch = userService.getPeopleYouMayKnow(currentUser.getEmail());
        assertEquals(10, firstBatch.size());

        Set<Long> firstBatchIds = new HashSet<>();
        for (UserSuggestionDto dto : firstBatch) {
            firstBatchIds.add(dto.getId());
            assertFalse(dto.getId() == currentUser.getId());
            assertFalse(dto.getId() == connectedUser.getId());
            assertFalse(dto.getId() == pendingUser.getId());
        }

        List<Long> unseenExpected = eligibleUsers.stream()
                .map(UserEntity::getId)
                .filter(id -> !firstBatchIds.contains(id))
                .toList();
        assertEquals(5, unseenExpected.size());

        List<UserSuggestionDto> refreshedBatch =
                userService.getPeopleYouMayKnow(currentUser.getEmail(), new ArrayList<>(firstBatchIds));
        assertEquals(10, refreshedBatch.size());

        Set<Long> refreshedIds = refreshedBatch.stream()
                .map(UserSuggestionDto::getId)
                .collect(java.util.stream.Collectors.toSet());

        assertTrue(refreshedIds.containsAll(unseenExpected),
                "Refreshed batch should prioritize all unseen users before filling with old ones");
    }
}
