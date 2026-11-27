package com.example.collabrix.backend.Controller;

import com.example.collabrix.backend.Dto.auth.ForgotPasswordRequest;
import com.example.collabrix.backend.Dto.auth.ResetPasswordRequest;
import com.example.collabrix.backend.Service.PasswordResetService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

// Two controllers may share the same URL prefix, as long as no two methods map to the same
// path. Your existing AuthController (login, register) keeps working untouched.
@RestController
@RequestMapping("/api/auth")
public class PasswordResetController {

    // ONE fixed sentence, used for every outcome of "forgot password" (account exists,
    // account doesn't exist, email failed). If these responses ever differed, the
    // form would leak which emails have accounts.
    private static final String FORGOT_MESSAGE =
            "If an account exists for that email, we have sent a reset link.";

    private final PasswordResetService passwordResetService;

    public PasswordResetController(PasswordResetService passwordResetService) {
        this.passwordResetService = passwordResetService;
    }

    // POST, not GET: it has a side effect (it sends an email), so it must never be
    // triggered by a browser prefetching a link or a crawler.
    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@RequestBody ForgotPasswordRequest request) {

        // The service returns quietly whether or not the account exists. A blank email
        // throws a 400, which is safe because it says nothing about accounts.
        passwordResetService.requestReset(request.email());

        return ResponseEntity.ok(Map.of("message", FORGOT_MESSAGE));
    }

    // The token travels in the request BODY here, not in the URL. URLs end up in server
    // logs, proxy logs and browser history; bodies don't. (The email link itself has
    // to carry the token in the URL. That's unavoidable, and the React page will
    // remove it from the address bar right after reading it, in Step 7.)
    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, String>> resetPassword(@RequestBody ResetPasswordRequest request) {

        // Throws a 400 for a bad password or a bad/expired/used token.
        passwordResetService.resetPassword(request.token(), request.newPassword());

        return ResponseEntity.ok(Map.of("message", "Your password has been updated. You can now log in."));
    }
}