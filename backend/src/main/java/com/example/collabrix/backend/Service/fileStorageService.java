package com.example.collabrix.backend.Service;


import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class fileStorageService {

    private static final Set<String> ALLOWED_IMAGE_EXTENSIONS =
            Set.of(".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg");

    @Value("${file.upload-dir:uploads}")
    private String uploadDir;

    public String saveProfileImage(MultipartFile file) {
        return saveImage(file, "profile");
    }

    public String saveCoverImage(MultipartFile file) {
        return saveImage(file, "cover");
    }

    public String saveProjectImage(MultipartFile file) {
        return saveImage(file, "projects");
    }

    public String saveIdeaImage(MultipartFile file) {
        return saveImage(file, "ideas");
    }

    public String savePostImage(MultipartFile file) {
        return saveImage(file, "posts");
    }

    public String saveImage(MultipartFile file, String folder) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No image file selected");
        }

        String originalFileName = file.getOriginalFilename();
        String extension = "";
        if (originalFileName != null && originalFileName.contains(".")) {
            extension = originalFileName.substring(originalFileName.lastIndexOf(".")).toLowerCase(Locale.ROOT);
        }

        String contentType = file.getContentType();
        boolean validContentType = contentType != null && contentType.toLowerCase(Locale.ROOT).startsWith("image/");
        boolean validExtension = ALLOWED_IMAGE_EXTENSIONS.contains(extension);

        if (!validContentType && !validExtension) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only image files are allowed (png, jpg, jpeg, gif, webp, svg)"
            );
        }

        try {
            String fileName = UUID.randomUUID() + extension;

            Path uploadPath = Paths.get(uploadDir, folder);
            Files.createDirectories(uploadPath);

            Path filePath = uploadPath.resolve(fileName);

            Files.copy(
                    file.getInputStream(),
                    filePath,
                    StandardCopyOption.REPLACE_EXISTING
            );

            return "/uploads/" + folder + "/" + fileName;
        } catch (IOException ex) {
            throw new RuntimeException("Failed to save image to " + folder, ex);
        }
    }
}
