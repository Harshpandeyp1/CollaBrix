package com.example.collabrix.backend.Controller;

import com.example.collabrix.backend.Dto.Idea.CreateIdeaDto;
import com.example.collabrix.backend.Dto.Idea.IdeaDto;
import com.example.collabrix.backend.Dto.Idea.UpdateIdeaDto;
import com.example.collabrix.backend.Service.IdeaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
@RestController
@RequestMapping("/api/playground")
@RequiredArgsConstructor
public class IdeaController {

    private final IdeaService ideaService;

    @PostMapping(value = "/{projectId}/ideas", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<IdeaDto> createIdea(
            @PathVariable Long projectId,
            @RequestBody CreateIdeaDto request) {

        IdeaDto idea =
                ideaService.createIdea(projectId, request);

        return ResponseEntity.ok(idea);
    }

    @PostMapping(value = "/{projectId}/ideas", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<IdeaDto> createIdeaWithImage(
            @PathVariable Long projectId,
            @ModelAttribute CreateIdeaDto request,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "image", required = false) MultipartFile image) {

        MultipartFile uploadedImage = (file != null && !file.isEmpty()) ? file : image;
        IdeaDto idea =
                ideaService.createIdea(projectId, request, uploadedImage);

        return ResponseEntity.ok(idea);
    }

    @GetMapping("/{projectId}/ideas")
    public ResponseEntity<List<IdeaDto>> getIdeas(
            @PathVariable Long projectId) {

        List<IdeaDto> ideas =
                ideaService.getIdeas(projectId);

        return ResponseEntity.ok(ideas);
    }

    @PutMapping(value = "/ideas/{ideaId}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<IdeaDto> updateIdea(
            @PathVariable Long ideaId,
            @RequestBody UpdateIdeaDto request) {

        IdeaDto updatedIdea =
                ideaService.updateIdea(ideaId, request);

        return ResponseEntity.ok(updatedIdea);
    }

    @PutMapping(value = "/ideas/{ideaId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<IdeaDto> updateIdeaWithImage(
            @PathVariable Long ideaId,
            @ModelAttribute UpdateIdeaDto request,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "image", required = false) MultipartFile image) {

        MultipartFile uploadedImage = (file != null && !file.isEmpty()) ? file : image;
        IdeaDto updatedIdea =
                ideaService.updateIdea(ideaId, request, uploadedImage);

        return ResponseEntity.ok(updatedIdea);
    }

    @PostMapping(value = "/ideas/{ideaId}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<IdeaDto> uploadIdeaImage(
            @PathVariable Long ideaId,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "image", required = false) MultipartFile image) {

        MultipartFile uploadedImage = (file != null && !file.isEmpty()) ? file : image;
        return ResponseEntity.ok(ideaService.uploadIdeaImage(ideaId, uploadedImage));
    }

    @DeleteMapping("/ideas/{ideaId}")
    public ResponseEntity<Void> deleteIdea(
            @PathVariable Long ideaId) {

        ideaService.deleteIdea(ideaId);

        return ResponseEntity.noContent().build();
    }
    @PatchMapping("/ideas/{ideaId}/save")
    public ResponseEntity<IdeaDto> saveIdea(@PathVariable Long ideaId,
                                            @RequestParam boolean saved) {
        return ResponseEntity.ok(ideaService.toggleSaved(ideaId, saved));
    }

    @GetMapping("/ideas/saved")
    public ResponseEntity<List<IdeaDto>> getSavedIdeas() {
        return ResponseEntity.ok(ideaService.getSavedIdeas());
    }
}
