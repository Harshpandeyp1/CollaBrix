package com.example.collabrix.backend.Controller;

import com.example.collabrix.backend.Dto.Post.CreatePost;
import com.example.collabrix.backend.Dto.Post.PostDto;
import com.example.collabrix.backend.Dto.Post.UpdatePost;
import com.example.collabrix.backend.Enum.PostStatus;
import com.example.collabrix.backend.Service.PostService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostService postService;

    // Create Post (JSON)
    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public PostDto createPost(@RequestBody CreatePost request) {
        return postService.createPost(request);
    }

    // Create Post (Multipart form-data with local image file)
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public PostDto createPostWithImage(
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) List<String> techStack,
            @RequestParam(required = false) List<String> rolesNeeded,
            @RequestParam(required = false) PostStatus status,
            @RequestParam(required = false) Integer teamSizeNeeded,
            @RequestParam(required = false) String duration,
            @RequestParam(required = false) String githubUrl,
            @RequestParam(required = false) String demoUrl,
            @RequestParam(required = false) List<String> tags,
            @RequestParam(required = false) Long projectId,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @RequestParam(value = "bannerImage", required = false) MultipartFile bannerImage
    ) {
        CreatePost request = new CreatePost();
        request.setTitle(title);
        request.setDescription(description);
        request.setTechStack(techStack);
        request.setRolesNeeded(rolesNeeded);
        request.setStatus(status);
        request.setTeamSizeNeeded(teamSizeNeeded);
        request.setDuration(duration);
        request.setGithubUrl(githubUrl);
        request.setDemoUrl(demoUrl);
        request.setTags(tags);
        request.setProjectId(projectId);

        MultipartFile uploadedImage = firstNonEmpty(file, image, bannerImage);
        return postService.createPost(request, uploadedImage);
    }

    // Discovery Feed
    @GetMapping
    public List<PostDto> getAllPosts() {
        return postService.getAllPosts();
    }

    // My Activity
    @GetMapping("/me")
    public List<PostDto> getMyPosts() {
        return postService.getMyPosts();
    }

    // Another User's Activity
    @GetMapping("/user/{userId}")
    public List<PostDto> getPostsByUser(@PathVariable Long userId) {
        return postService.getPostsByUser(userId);
    }

    // Single Post
    @GetMapping("/{id}")
    public PostDto getPost(@PathVariable Long id) {
        return postService.getPost(id);
    }

    // Update Post (JSON)
    @PutMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public PostDto updatePost(
            @PathVariable Long id,
            @RequestBody UpdatePost request) {

        return postService.updatePost(id, request);
    }

    // Update Post (Multipart form-data with local image file)
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public PostDto updatePostWithImage(
            @PathVariable Long id,
            @RequestParam(required = false) String title,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) List<String> techStack,
            @RequestParam(required = false) List<String> rolesNeeded,
            @RequestParam(required = false) PostStatus status,
            @RequestParam(required = false) Integer teamSizeNeeded,
            @RequestParam(required = false) String duration,
            @RequestParam(required = false) String githubUrl,
            @RequestParam(required = false) String demoUrl,
            @RequestParam(required = false) List<String> tags,
            @RequestParam(required = false) Long projectId,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @RequestParam(value = "bannerImage", required = false) MultipartFile bannerImage
    ) {
        UpdatePost request = new UpdatePost();
        request.setTitle(title);
        request.setDescription(description);
        request.setTechStack(techStack);
        request.setRolesNeeded(rolesNeeded);
        request.setStatus(status);
        request.setTeamSizeNeeded(teamSizeNeeded);
        request.setDuration(duration);
        request.setGithubUrl(githubUrl);
        request.setDemoUrl(demoUrl);
        request.setTags(tags);
        request.setProjectId(projectId);

        MultipartFile uploadedImage = firstNonEmpty(file, image, bannerImage);
        return postService.updatePost(id, request, uploadedImage);
    }

    // Upload/replace banner image for an existing post
    @PostMapping(value = "/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public PostDto uploadPostImage(
            @PathVariable Long id,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "image", required = false) MultipartFile image,
            @RequestParam(value = "bannerImage", required = false) MultipartFile bannerImage
    ) {
        return postService.uploadPostImage(id, firstNonEmpty(file, image, bannerImage));
    }

    // Delete Post
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletePost(@PathVariable Long id) {
        postService.deletePost(id);
    }

    private MultipartFile firstNonEmpty(MultipartFile... files) {
        for (MultipartFile candidate : files) {
            if (candidate != null && !candidate.isEmpty()) {
                return candidate;
            }
        }
        return null;
    }
}
