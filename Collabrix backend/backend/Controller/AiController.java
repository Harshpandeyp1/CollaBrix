package com.example.collabrix.backend.Controller;

import com.example.collabrix.backend.Dto.Ai.ImproveIdeaRequest;
import com.example.collabrix.backend.Dto.Ai.ImprovedIdeaDto;
import com.example.collabrix.backend.Dto.Ai.ProjectPlanDto;
import com.example.collabrix.backend.Service.AiPlanService;
import com.example.collabrix.backend.Service.AiService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;


@RestController
@RequestMapping("/api/ai")
public class AiController {

    // One dependency per feature. The controller still knows nothing about
    // ChatClient, prompts, repositories or limits.
    private final AiService aiService;
    private final AiPlanService aiPlanService;

    public AiController(AiService aiService, AiPlanService aiPlanService) {
        this.aiService = aiService;
        this.aiPlanService = aiPlanService;
    }

    // ---------- FEATURE 1: improve an idea's text (unchanged) ----------
    @PostMapping("/improve-idea")
    public ResponseEntity<ImprovedIdeaDto> improveIdea(@RequestBody ImproveIdeaRequest request,
                                                       Authentication auth) {
        return ResponseEntity.ok(aiService.improveIdea(requireUser(auth), request));
    }

    // ---------- FEATURE 2: turn a saved idea into a project plan ----------
    @PostMapping("/ideas/{ideaId}/plan")
    public ResponseEntity<ProjectPlanDto> planFromIdea(@PathVariable Long ideaId,
                                                       Authentication auth) {
        return ResponseEntity.ok(aiPlanService.planFromIdea(requireUser(auth), ideaId));
    }

    // ---------- FEATURE 3: generate a plan from an existing project ----------
    // Full route: POST /api/ai/projects/{projectId}/plan
    // No @RequestBody — the project title and description come from the DB via projectId.
    @PostMapping("/projects/{projectId}/plan")
    public ResponseEntity<ProjectPlanDto> planFromProject(
            @PathVariable Long projectId,
            Authentication auth) {
        return ResponseEntity.ok(
                aiPlanService.planFromProject(requireUser(auth), projectId)
        );
    }

    // Private helper: guard every endpoint. Returns the caller's email from the JWT.
    private String requireUser(Authentication auth) {
        if (auth == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Please log in.");
        }
        return auth.getName();
    }
}
