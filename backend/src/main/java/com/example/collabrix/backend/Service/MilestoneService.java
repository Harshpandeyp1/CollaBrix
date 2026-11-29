package com.example.collabrix.backend.Service;

import com.example.collabrix.backend.Dto.Milestone.CreateMilestoneDto;
import com.example.collabrix.backend.Dto.Milestone.MilestoneDto;
import com.example.collabrix.backend.Dto.Milestone.UpdateMilestoneDto;
import com.example.collabrix.backend.Entity.Project;
import com.example.collabrix.backend.Entity.ProjectMilestone;
import com.example.collabrix.backend.Entity.UserEntity;
import com.example.collabrix.backend.Enum.InterestStatus;
import com.example.collabrix.backend.Enum.MilestoneAssigneeType;
import com.example.collabrix.backend.Enum.NotificationType;
import com.example.collabrix.backend.Repository.MilestoneRepository;
import com.example.collabrix.backend.Repository.ProjectInterestRepo;
import com.example.collabrix.backend.Repository.ProjectRepo;
import com.example.collabrix.backend.Repository.UserRepo;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
// CHANGED: every method runs in a transaction. Writes and the notification they cause
// then succeed or fail together, and lazy fields can be read safely.
@Transactional
public class MilestoneService {

    private final MilestoneRepository milestoneRepository;
    private final ProjectRepo projectRepo;
    private final ProjectInterestRepo projectInterestRepo;
    private final UserRepo userRepo;
    private final NotificationService notificationService;   // NEW

    // ── helpers (currentUser, requireMember, requireOwner unchanged) ──────────

    private UserEntity currentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return userRepo.findByEmail(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found."));
    }

    private Project requireMember(Long projectId) {
        UserEntity user = currentUser();

        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found."));

        if (project.getUser().getId() == user.getId()) {
            return project;
        }

        projectInterestRepo
                .findByProjectIdAndUserId(projectId, user.getId())
                .filter(i -> i.getStatus() == InterestStatus.ACCEPTED)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.FORBIDDEN, "You are not a member of this project."));

        return project;
    }

    private Project requireOwner(Long projectId) {
        UserEntity user = currentUser();

        Project project = projectRepo.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found."));

        if (project.getUser().getId() != user.getId()) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Only the project owner can manage milestones.");
        }

        return project;
    }

    // NEW: "is this user the owner or an accepted collaborator?" as a yes/no.
    private boolean isMember(Project project, long userId) {
        if (project.getUser().getId() == userId) {
            return true;
        }
        return projectInterestRepo.findByProjectIdAndUserId(project.getId(), userId)
                .filter(i -> i.getStatus() == InterestStatus.ACCEPTED)
                .isPresent();
    }

    // NEW: turns the ids sent by the browser into real users, and enforces the rules
    // SERVER-SIDE. The form checks the same things, but a form is only a convenience:
    // anyone can send a raw request. We trust nothing the client says.
    private Set<UserEntity> resolveAssignees(Project project,
                                             MilestoneAssigneeType type,
                                             List<Long> ids) {

        if (type == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Choose whether the milestone is for one person or a group.");
        }

        // LinkedHashSet: drops duplicates (so [5, 5] counts as ONE person) and keeps order.
        Set<Long> distinct = new LinkedHashSet<>(ids == null ? List.<Long>of() : ids);

        if (type == MilestoneAssigneeType.INDIVIDUAL && distinct.size() != 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Choose exactly one member for this milestone.");
        }
        if (type == MilestoneAssigneeType.GROUP && distinct.size() < 2) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Choose at least two members for a group milestone.");
        }

        Set<UserEntity> users = new LinkedHashSet<>();

        for (Long id : distinct) {
            // ONE message for "no such user" and "not a member": different messages would
            // let someone probe which user ids exist.
            UserEntity user = id == null ? null : userRepo.findById(id).orElse(null);

            if (user == null || !isMember(project, user.getId())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Every assignee must be a member of this project.");
            }
            users.add(user);
        }

        return users;
    }

    private String displayName(UserEntity user) {
        String full = user.getFullName();
        return (full != null && !full.isBlank()) ? full : user.getUsername();
    }

    // CHANGED: includes the assignee and achieved fields the frontend reads.
    private MilestoneDto toDto(ProjectMilestone m) {

        List<UserEntity> assignees = m.getAssignees().stream()
                .sorted(Comparator.comparing(UserEntity::getUsername))   // stable order on screen
                .toList();

        boolean achieved = m.isCompleted();

        return MilestoneDto.builder()
                .id(m.getId())
                .title(m.getTitle())
                .description(m.getDescription())
                .dueDate(m.getDueDate())
                .completed(achieved)
                .projectId(m.getProject().getId())
                .createdById(m.getCreatedBy().getId())
                .createdByUsername(m.getCreatedBy().getUsername())
                .createdAt(m.getCreatedAt())
                .assigneeType(m.getAssigneeType())
                .assigneeIds(assignees.stream().map(UserEntity::getId).toList())
                .assignees(assignees.stream()
                        .map(a -> new MilestoneDto.AssigneeDto(a.getId(), a.getUsername(), a.getFullName()))
                        .toList())
                .achieved(achieved)
                .status(achieved ? "ACHIEVED" : "PENDING")
                .achievedAt(m.getAchievedAt())
                .build();
    }

    // ── CRUD ───────────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<MilestoneDto> getMilestones(Long projectId) {
        requireMember(projectId);
        return milestoneRepository
                .findByProjectIdOrderByCreatedAtDesc(projectId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    public MilestoneDto createMilestone(Long projectId, CreateMilestoneDto request) {

        UserEntity user = currentUser();
        Project project = requireOwner(projectId);

        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Milestone title cannot be empty.");
        }

        // NEW: validate assignees BEFORE building anything.
        Set<UserEntity> assignees = resolveAssignees(project, request.getAssigneeType(), request.getAssigneeIds());

        ProjectMilestone milestone = ProjectMilestone.builder()
                .title(request.getTitle().trim())
                .description(request.getDescription())
                .dueDate(request.getDueDate())
                .completed(false)
                .project(project)
                .createdBy(user)
                .assigneeType(request.getAssigneeType())   // NEW
                .assignees(assignees)                      // NEW
                .build();

        return toDto(milestoneRepository.save(milestone));
    }

    public MilestoneDto updateMilestone(Long milestoneId, UpdateMilestoneDto request) {

        ProjectMilestone milestone = milestoneRepository.findById(milestoneId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Milestone not found."));

        Project project = requireOwner(milestone.getProject().getId());   // CHANGED: keep the result

        if (request.getTitle() != null && !request.getTitle().isBlank()) {
            milestone.setTitle(request.getTitle().trim());
        }

        if (request.getDescription() != null) {
            milestone.setDescription(request.getDescription());
        }

        // NEW: if the deadline changed, the old "owner was warned" no longer applies.
        // Without this, moving a date and missing it again would never warn twice.
        LocalDate oldDueDate = milestone.getDueDate();
        milestone.setDueDate(request.getDueDate());
        if (!Objects.equals(oldDueDate, request.getDueDate())) {
            milestone.setOverdueNotifiedAt(null);
        }

        // NEW: replace the assignees when the request carries them.
        if (request.getAssigneeIds() != null) {
            Set<UserEntity> assignees = resolveAssignees(project, request.getAssigneeType(), request.getAssigneeIds());
            milestone.setAssigneeType(request.getAssigneeType());
            milestone.getAssignees().clear();          // change the managed collection in place
            milestone.getAssignees().addAll(assignees);
        }

        // REMOVED: "if (request.getCompleted() != null) milestone.setCompleted(...)".
        // That let the owner flip a milestone to achieved through the PUT, skipping the
        // assignee rule and the notification. Achieving now goes ONLY through achieve().

        return toDto(milestoneRepository.save(milestone));
    }

    public void deleteMilestone(Long milestoneId) {

        ProjectMilestone milestone = milestoneRepository.findById(milestoneId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Milestone not found."));

        requireOwner(milestone.getProject().getId());

        milestoneRepository.delete(milestone);
    }

    // ── NEW: ACHIEVE ───────────────────────────────────────────────────────────

    /** POST /api/playground/milestones/{milestoneId}/achieve — assignees only */
    public MilestoneDto achieve(Long milestoneId) {

        UserEntity user = currentUser();

        // 1. Does it exist?
        ProjectMilestone milestone = milestoneRepository.findById(milestoneId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Milestone not found."));

        // 2. Still a member of the project? (Someone removed from the project may still be
        //    listed as an assignee.)
        Project project = requireMember(milestone.getProject().getId());

        // 3. RULE 1: only an assignee. This is THE enforcement; the hidden button is not.
        if (!milestoneRepository.existsByIdAndAssignees_Id(milestoneId, user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Only members assigned to this milestone can mark it achieved.");
        }

        // 4. Read everything we need BEFORE the claim. claimAchieved has
        //    clearAutomatically = true, which detaches every loaded entity afterwards,
        //    and touching a lazy field on a detached entity throws.
        long ownerId = project.getUser().getId();
        Long projectId = project.getId();
        String title = milestone.getTitle();
        String who = displayName(user);

        // 5. CLAIM it. 1 = we achieved it just now. 0 = it was already achieved.
        int claimed = milestoneRepository.claimAchieved(milestoneId, user, LocalDateTime.now());

        // 6. RULES 2 and 3. Notify the owner only if (a) WE did the achieving, so a
        //    repeated click sends nothing, and (b) the achiever is NOT the owner, so
        //    the owner is never told about their own click.
        //    ownerId and user.getId() are primitive longs, so != compares VALUES.
        //    (With boxed Long objects, == / != compares identity and silently breaks
        //    above 127. Use .equals() there.)
        if (claimed == 1 && ownerId != user.getId()) {
            notificationService.createNotification(
                    ownerId,
                    NotificationType.MILESTONE_ACHIEVED,
                    MilestoneMessages.achieved(who, title),
                    projectId);
        }

        // 7. Reload fresh state for the response (the claim bypassed JPA's memory).
        return toDto(milestoneRepository.findById(milestoneId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Milestone not found.")));
    }
}