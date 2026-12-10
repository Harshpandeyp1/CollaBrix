package com.example.collabrix.backend;

import com.example.collabrix.backend.Entity.UserEntity;
import com.example.collabrix.backend.Repository.UserRepo;
import com.example.collabrix.backend.Security.JwtService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.FileSystemUtils;
import org.springframework.web.context.WebApplicationContext;

import java.nio.file.Path;
import java.nio.file.Paths;

import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@Transactional
class FileUploadEndpointsIntegrationTest {

    @Autowired
    private WebApplicationContext context;

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private JwtService jwtService;

    @Value("${file.upload-dir:uploads-test}")
    private String uploadDir;

    private MockMvc mockMvc;
    private String authHeader;
    private String otherUserAuthHeader;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders
                .webAppContextSetup(context)
                .apply(springSecurity())
                .build();

        UserEntity user = userRepo.save(UserEntity.builder()
                .username("uploader_user")
                .email("uploader@example.com")
                .password("password")
                .fullName("Uploader User")
                .build());

        UserEntity otherUser = userRepo.save(UserEntity.builder()
                .username("viewer_user")
                .email("viewer@example.com")
                .password("password")
                .fullName("Viewer User")
                .build());

        authHeader = "Bearer " + jwtService.generateToken(user.getEmail());
        otherUserAuthHeader = "Bearer " + jwtService.generateToken(otherUser.getEmail());
    }

    @AfterEach
    void cleanUploads() throws Exception {
        Path path = Paths.get(uploadDir);
        FileSystemUtils.deleteRecursively(path);
    }

    @Test
    void createProjectAndIdeaAndPostWithLocalImageFilesAndServeMedia() throws Exception {
        byte[] pngBytes = new byte[]{(byte) 137, 80, 78, 71, 13, 10, 26, 10};

        MockMultipartFile projectImage = new MockMultipartFile(
                "file", "project-banner.png", MediaType.IMAGE_PNG_VALUE, pngBytes);

        MvcResult projectRes = mockMvc.perform(multipart("/api/projects")
                        .file(projectImage)
                        .param("title", "Collabrix Mobile")
                        .param("description", "Mobile app")
                        .param("techStack", "React Native, Spring Boot")
                        .header("Authorization", authHeader))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.title").value("Collabrix Mobile"))
                .andExpect(jsonPath("$.data.image").value(containsString("/api/media/projects/")))
                .andReturn();

        JsonNode projectJson = objectMapper.readTree(projectRes.getResponse().getContentAsString());
        long projectId = projectJson.path("data").path("id").asLong();
        String projectImageUrl = projectJson.path("data").path("image").asText();
        String projectMediaPath = projectImageUrl.substring(projectImageUrl.indexOf("/api/media/"));

        mockMvc.perform(get(projectMediaPath))
                .andExpect(status().isOk());

        // Another user viewing a shared project via GET /api/projects/{id} should succeed (200)
        mockMvc.perform(get("/api/projects/" + projectId)
                        .header("Authorization", otherUserAuthHeader))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(projectId))
                .andExpect(jsonPath("$.data.title").value("Collabrix Mobile"));

        // Another user trying to delete someone else's project should get 403 Forbidden (not 500)
        mockMvc.perform(delete("/api/projects/" + projectId)
                        .header("Authorization", otherUserAuthHeader))
                .andExpect(status().isForbidden());

        MockMultipartFile ideaImage = new MockMultipartFile(
                "image", "idea-sketch.png", MediaType.IMAGE_PNG_VALUE, pngBytes);

        MvcResult ideaRes = mockMvc.perform(multipart("/api/playground/" + projectId + "/ideas")
                        .file(ideaImage)
                        .param("title", "Realtime Whiteboard")
                        .param("description", "Collaborative canvas")
                        .header("Authorization", authHeader))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Realtime Whiteboard"))
                .andExpect(jsonPath("$.image").value(containsString("/api/media/ideas/")))
                .andReturn();

        JsonNode ideaJson = objectMapper.readTree(ideaRes.getResponse().getContentAsString());
        long ideaId = ideaJson.path("id").asLong();
        assertTrue(ideaJson.path("image").asText().endsWith(".png"));

        MockMultipartFile postBanner = new MockMultipartFile(
                "bannerImage", "post-banner.png", MediaType.IMAGE_PNG_VALUE, pngBytes);

        mockMvc.perform(multipart("/api/posts")
                        .file(postBanner)
                        .param("title", "Looking for frontend dev")
                        .param("description", "Join our project")
                        .param("techStack", "React", "TypeScript")
                        .param("projectId", String.valueOf(projectId))
                        .header("Authorization", authHeader))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Looking for frontend dev"))
                .andExpect(jsonPath("$.bannerImage").value(containsString("/api/media/posts/")));

        // Standalone image upload endpoint on idea
        MockMultipartFile replacementIdeaImg = new MockMultipartFile(
                "file", "idea-v2.jpg", MediaType.IMAGE_JPEG_VALUE, pngBytes);

        MvcResult ideaUploadRes = mockMvc.perform(multipart("/api/playground/ideas/" + ideaId + "/image")
                        .file(replacementIdeaImg)
                        .header("Authorization", authHeader))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.image").value(containsString("/api/media/ideas/")))
                .andReturn();

        String updatedIdeaImg = objectMapper.readTree(ideaUploadRes.getResponse().getContentAsString())
                .path("image").asText();
        assertTrue(updatedIdeaImg.endsWith(".jpg"));

        // Existing JSON endpoints remain backward-compatible
        mockMvc.perform(post("/api/projects")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"JSON Project\",\"description\":\"Still works\"}")
                        .header("Authorization", authHeader))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.title").value("JSON Project"));

        MvcResult jsonIdeaRes = mockMvc.perform(post("/api/playground/" + projectId + "/ideas")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"JSON Idea\",\"description\":\"Still works\"}")
                        .header("Authorization", authHeader))
                .andExpect(status().isOk())
                .andReturn();
        assertEquals("JSON Idea", objectMapper.readTree(jsonIdeaRes.getResponse().getContentAsString()).path("title").asText());
    }
}
