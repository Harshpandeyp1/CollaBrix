package com.example.collabrix.backend.mapper;

import com.example.collabrix.backend.Dto.Project.CreateProject;
import com.example.collabrix.backend.Dto.Project.ProjectDto;
import com.example.collabrix.backend.Dto.Project.UpdateProject;
import com.example.collabrix.backend.Entity.Project;
import com.example.collabrix.backend.util.MediaUrlResolver;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.Named;

import java.util.List;

@Mapper(componentModel = "spring")
public interface ProjectMapper {
    // The service sets the owner; IDs and relationship collections are persistence-managed.
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "image", ignore = true)
    @Mapping(target = "projectRole", ignore = true)
    @Mapping(target = "teamSize", ignore = true)
    @Mapping(target = "lookingFor", ignore = true)
    @Mapping(target = "user", ignore = true)
    @Mapping(target = "discussionMessages", ignore = true)
    @Mapping(target = "tasks", ignore = true)
    @Mapping(target = "ideas", ignore = true)
    @Mapping(target = "files", ignore = true)
    @Mapping(target = "interests", ignore = true)
    @Mapping(target = "activities", ignore = true)
    @Mapping(target = "posts", ignore = true)
    Project toEntity(CreateProject request);


    @Mapping(source = "user.id", target = "userId")
    @Mapping(source = "image", target = "image", qualifiedByName = "resolveMediaUrl")
    ProjectDto toDto(Project project);
    List<ProjectDto> toDtoList(List<Project> projects);

    // Requests must not replace the owner, identity, or managed relationship collections.
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "image", ignore = true)
    @Mapping(target = "projectRole", ignore = true)
    @Mapping(target = "teamSize", ignore = true)
    @Mapping(target = "lookingFor", ignore = true)
    @Mapping(target = "user", ignore = true)
    @Mapping(target = "discussionMessages", ignore = true)
    @Mapping(target = "tasks", ignore = true)
    @Mapping(target = "ideas", ignore = true)
    @Mapping(target = "files", ignore = true)
    @Mapping(target = "interests", ignore = true)
    @Mapping(target = "activities", ignore = true)
    @Mapping(target = "posts", ignore = true)
    void updateEntityFromDto(
            UpdateProject request,
            @MappingTarget Project project
    );

    @Named("resolveMediaUrl")
    default String resolveMediaUrl(String path) {
        return MediaUrlResolver.resolve(path);
    }
}
