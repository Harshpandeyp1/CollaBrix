package com.example.collabrix.backend.Controller;

import com.example.collabrix.backend.Dto.auth.UserSuggestionDto;
import com.example.collabrix.backend.Service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;

    @GetMapping("/suggestion")
    public List<UserSuggestionDto> getPeopleYouMayKnow(
            Authentication authentication,
            @RequestParam(required = false) List<Long> excludeIds
    ) {
        return userService.getPeopleYouMayKnow(authentication.getName(), excludeIds);
    }

    @GetMapping("/suggestion/refresh")
    public List<UserSuggestionDto> refreshPeopleYouMayKnow(
            Authentication authentication,
            @RequestParam(required = false) List<Long> excludeIds
    ) {
        return userService.getPeopleYouMayKnow(authentication.getName(), excludeIds);
    }
}
