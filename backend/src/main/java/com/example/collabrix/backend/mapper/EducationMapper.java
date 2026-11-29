package com.example.collabrix.backend.mapper;

import com.example.collabrix.backend.Dto.Education.CreateEducation;
import com.example.collabrix.backend.Dto.Education.EducationDto;
import com.example.collabrix.backend.Dto.Education.UpdateEducation;
import com.example.collabrix.backend.Entity.Education;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;

import java.util.List;

@Mapper(componentModel = "spring")
public interface EducationMapper {
    // The service owns the association and the database owns the identifier.
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "user", ignore = true)
    Education toEntity(CreateEducation request);
    EducationDto toDto(Education education);
    List<EducationDto> toDtoList(List<Education> education);

    // Never let a request replace the persisted identity or owner.
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "user", ignore = true)
    void updateEntityFromDto(
            UpdateEducation request,
            @MappingTarget Education education
    );
}
