package car_rental.controller;

import java.util.List;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import car_rental.dto.request.AdminLoginRequest;
import car_rental.dto.request.ChangePasswordRequest;
import car_rental.dto.request.CustomerLoginRequest;
import car_rental.dto.request.CustomerRegisterRequest;
import car_rental.dto.request.ForgotPasswordRequest;
import car_rental.dto.request.ResetPasswordRequest;
import car_rental.dto.request.SecurityQuestionRequest;
import car_rental.dto.request.UpdateCustomerProfileRequest;
import car_rental.dto.request.VerifyEmailRequest;
import car_rental.dto.response.AuthResponse;
import car_rental.dto.response.CustomerResponse;
import car_rental.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/admin/login")
    public ResponseEntity<AuthResponse> adminLogin(@Valid @RequestBody AdminLoginRequest request) {

        AuthResponse response = authService.adminLogin(request);
        return ResponseEntity.ok(response);

    }

    @PostMapping("/admin/change-password")
    public ResponseEntity<String> adminChangeFirstPassword(@Valid @RequestBody ChangePasswordRequest request,
            Authentication authentication) {

        String adminId = (String) authentication.getDetails(); // get admin id from jwt token via authentication
        authService.adminChangeFirstPassword(adminId, request);
        return ResponseEntity.ok("Password changed successfully");
    }

    // @PostMapping("/admin/security-questions")
    // public ResponseEntity<String> adminSecurityQuestions(@Valid @RequestBody
    // List<SecurityQuestionRequest> questions,
    // Authentication authentication) {
    // String adminId = (String) authentication.getDetails();
    // authService.adminSecurityQuestions(adminId, questions);
    // return ResponseEntity.ok("Security questions saved successfully");
    // }

    @PostMapping("/admin/forgot-password")
    public ResponseEntity<String> adminForgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        // TODO: process POST request
        authService.adminForgotPassword(request);
        return ResponseEntity.ok("Answer verified.You can now reset your password");

    }

    @PostMapping("/admin/reset-password")
    public ResponseEntity<String> adminResetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        // TODO: process POST request
        authService.adminResetPassword(request);

        return ResponseEntity.ok("Password reset successfully");
    }

    @PostMapping(value="/customer/register", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<String> customerRegister(
            @Valid @RequestPart("data") CustomerRegisterRequest request,
            @RequestPart("licenseFrontImage") MultipartFile licenseFrontImage,
            @RequestPart("licenseBackImage") MultipartFile licenseBackImage) throws Exception {
        // TODO: process POST request
        authService.customerRegister(request, licenseFrontImage, licenseBackImage);

        return ResponseEntity.ok(
                "OTP sent to " + request.getEmail() +
                        ". Please verify your email.");
    }

    @PostMapping("/customer/verify-email")
    public ResponseEntity<CustomerResponse> verifyEmail(
            @Valid @RequestBody VerifyEmailRequest request) throws Exception {
        CustomerResponse response = authService.verifyEmail(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/customer/login")
    public ResponseEntity<AuthResponse> customerLogin(@Valid @RequestBody CustomerLoginRequest request) {
        AuthResponse response = authService.customerLogin(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/customer/forgot-password")
    public ResponseEntity<String> postMethodName(@Valid @RequestBody ForgotPasswordRequest request) {
        // TODO: process POST request
        authService.customerForgotPassword(request);
        return ResponseEntity.ok("Answer verified. You can now reset your password");
    }

    @PostMapping("/customer/reset-password")
    public ResponseEntity<String> customerResetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        // TODO: process POST request
        authService.customerResetPassword(request);
        return ResponseEntity.ok("Password reset successfully");
    }

    @PutMapping("/customer/profile")
    public ResponseEntity<CustomerResponse> customerUpateProfile(
            @Valid @RequestPart("data") UpdateCustomerProfileRequest request,
            @RequestPart(value = "profileImage", required = false) MultipartFile profileImage,
            @RequestPart(value = "licenseFrontImage", required = false) MultipartFile licenseFrontImage,
            @RequestPart(value = "licenseBackImage", required = false) MultipartFile licenseBackImage,
            Authentication authentication) throws Exception {
        // TODO: process POST request

        String customerId = (String) authentication.getDetails();
        CustomerResponse response = authService.customerUpdateProfile(customerId, request, profileImage,
                licenseFrontImage,
                licenseBackImage);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/customer/change-password")
    public ResponseEntity<String> customerChangePassword(
            @Valid @RequestBody ChangePasswordRequest request, Authentication authentication) {
        // TODO: process POST request
        String customerId = (String) authentication.getDetails();
        authService.customerChangePassword(customerId, request);

        return ResponseEntity.ok("Password changed successfully");
    }

}
