package com.example.collabrix.backend.Service;

import com.example.collabrix.backend.Dto.Post.CreatePost;
import com.example.collabrix.backend.Dto.Post.PostDto;
import com.example.collabrix.backend.Dto.Post.UpdatePost;
import com.example.collabrix.backend.Entity.Post;
import com.example.collabrix.backend.Entity.Project;
import com.example.collabrix.backend.Entity.UserEntity;
import com.example.collabrix.backend.Repository.PostRepo;
import com.example.collabrix.backend.Repository.ProjectRepo;
import com.example.collabrix.backend.Repository.UserRepo;
import com.example.collabrix.backend.Repository.CommentRepo;
import com.example.collabrix.backend.Repository.PostLikeRepo;
import com.example.collabrix.backend.exception.ResourceNotFoundException;
import com.example.collabrix.backend.mapper.PostMapper;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PostService {
    private final PostRepo postRepository;

    private final UserRepo userRepository;

    private final PostMapper postMapper;

    private final ProjectRepo projectRepo;

    private final CommentRepo commentRepo;

    private final PostLikeRepo postLikeRepo;

    private final fileStorageService fileStorageService;

    private UserEntity getCurrentUser(){
        Authentication authentication= SecurityContextHolder.getContext().getAuthentication();
        String email=authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(()->new ResourceNotFoundException("User not found"));
    }
    private Post getPostForCurrentUser(Long id) {

        Post post = postRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Post not found"));

        UserEntity currentUser = getCurrentUser();

        if (post.getUser().getId() != currentUser.getId()) {
            throw new RuntimeException("You are not allowed to modify this post");
        }

        return post;
    }
    @Transactional
    public PostDto createPost(CreatePost request) {
        return createPost(request, null);
    }

    @Transactional
    public PostDto createPost(CreatePost request, MultipartFile bannerFile) {

        UserEntity currentUser = getCurrentUser();

        Post post = postMapper.toEntity(request);

        post.setUser(currentUser);

        if (bannerFile != null && !bannerFile.isEmpty()) {
            post.setBannerImage(fileStorageService.savePostImage(bannerFile));
        }

        // If this post is associated with a project
        if (request.getProjectId() != null) {

            Project project = projectRepo.findById(request.getProjectId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException("Project not found"));



            post.setProject(project);
        }

        Post saved = postRepository.save(post);

        return postMapper.toDto(saved);
    }
    public List<PostDto> getAllPosts() {

        return postRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(postMapper::toDto)
                .toList();
    }
    public List<PostDto> getMyPosts() {

        UserEntity currentUser = getCurrentUser();

        return postRepository.findByUser(currentUser)
                .stream()
                .map(postMapper::toDto)
                .toList();
    }
    public List<PostDto> getPostsByUser(Long userId) {

        return postRepository.findByUserId(userId)
                .stream()
                .map(postMapper::toDto)
                .toList();
    }
    public PostDto getPost(Long id) {

        Post post = postRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Post not found"));

        return postMapper.toDto(post);
    }
    @Transactional
    public PostDto updatePost(Long id, UpdatePost request) {
        return updatePost(id, request, null);
    }

    @Transactional
    public PostDto updatePost(Long id, UpdatePost request, MultipartFile bannerFile) {

        Post post = getPostForCurrentUser(id);

        postMapper.updateEntityFromDto(request, post);

        if (bannerFile != null && !bannerFile.isEmpty()) {
            post.setBannerImage(fileStorageService.savePostImage(bannerFile));
        }

        if (request.getProjectId() != null) {

            Project project = projectRepo.findById(request.getProjectId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException("Project not found"));

            post.setProject(project);

        } else {
            // Remove project association if projectId is null
            post.setProject(null);
        }

        Post updated = postRepository.save(post);

        return postMapper.toDto(updated);
    }

    @Transactional
    public PostDto uploadPostImage(Long id, MultipartFile bannerFile) {
        Post post = getPostForCurrentUser(id);
        post.setBannerImage(fileStorageService.savePostImage(bannerFile));
        Post updated = postRepository.save(post);
        return postMapper.toDto(updated);
    }
    @Transactional
    public void deletePost(Long id) {

        Post post = getPostForCurrentUser(id);

        // Remove child rows first so their foreign keys do not prevent deletion.
        postLikeRepo.deleteAllByPostId(id);
        commentRepo.deleteAllByPostId(id);
        postRepository.delete(post);
    }
}
