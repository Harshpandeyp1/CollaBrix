package com.example.collabrix.backend.Controller;

import com.example.collabrix.backend.Dto.Milestone.CreateMilestoneDto;
import com.example.collabrix.backend.Dto.Milestone.MilestoneDto;
import com.example.collabrix.backend.Dto.Milestone.UpdateMilestoneDto;
import com.example.collabrix.backend.Service.MilestoneService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Milestone CRUD — mounted under /api/playground to sit alongside
 * the existing task endpoints.
 *
 *   GET    /api/playground/{projectId}/milestones          → list (members)
 *   POST   /api/playground/{projectId}/milestones          → create (owner)
 *   PUT    /api/playground/milestones/{milestoneId}        → update (owner)
 *   DELETE /api/playground/milestones/{milestoneId}        → delete (owner)
 *   POST   /api/playground/milestones/{milestoneId}/achieve → achieve (assignee)
 */
@RestController
@RequestMapping("/api/playground")
@RequiredArgsConstructor
public class MilestoneController {

    private final MilestoneService milestoneService;

    @GetMapping("/{projectId}/milestones")
    public ResponseEntity<List<MilestoneDto>> getMilestones(
            @PathVariable Long projectId) {

        return ResponseEntity.ok(milestoneService.getMilestones(projectId));
    }

    @PostMapping("/{projectId}/milestones")
    public ResponseEntity<MilestoneDto> createMilestone(
            @PathVariable Long projectId,
            @RequestBody CreateMilestoneDto request) {

        MilestoneDto created = milestoneService.createMilestone(projectId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/milestones/{milestoneId}")
    public ResponseEntity<MilestoneDto> updateMilestone(
            @PathVariable Long milestoneId,
            @RequestBody UpdateMilestoneDto request) {

        return ResponseEntity.ok(milestoneService.updateMilestone(milestoneId, request));
    }

    @DeleteMapping("/milestones/{milestoneId}")
    public ResponseEntity<Void> deleteMilestone(
            @PathVariable Long milestoneId) {

        milestoneService.deleteMilestone(milestoneId);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/milestones/{milestoneId}/achieve")
    public ResponseEntity<MilestoneDto> achieveMilestone(
            @PathVariable Long milestoneId) {

        return ResponseEntity.ok(milestoneService.achieve(milestoneId));
    }
}
