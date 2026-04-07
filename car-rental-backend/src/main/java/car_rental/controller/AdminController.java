package car_rental.controller;

import java.io.IOException;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import car_rental.dto.request.CreateAdminRequest;
import car_rental.dto.request.UpdateAdminProfileRequest;
import car_rental.dto.request.VerifyEmailRequest;
import car_rental.dto.response.AdminResponse;
import car_rental.service.AdminService;
import jakarta.mail.Multipart;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;

@RestController
@RequestMapping("/api/admins")
@RequiredArgsConstructor
public class AdminController {
    private final AdminService adminService;

    @PostMapping("/send-otp")
    public ResponseEntity<String> sendAdminCreationOtp(@Valid @RequestBody CreateAdminRequest request,
            Authentication authentication) throws Exception {

        String createrId = (String) authentication.getDetails();
        adminService.createAdmin(createrId, request);
        return ResponseEntity.ok("OTP sent to the email address.");

    }

    @PostMapping("/verify-and-create")
    public ResponseEntity<AdminResponse> verifyAndCreateAdmin(@Valid @RequestBody VerifyEmailRequest request)
            throws Exception {
        AdminResponse response = adminService.verifyAndCreateAdmin(request);
        return ResponseEntity.ok(response);

    }

    @GetMapping
    public ResponseEntity<List<AdminResponse>> getAllAdmins() throws Exception {
        List<AdminResponse> responses = adminService.getAllAdmins();
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/{id}")
    public ResponseEntity<AdminResponse> getAdminById(@PathVariable String id) {
        AdminResponse response = adminService.getAdminById(id);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/deactivate")
    public ResponseEntity<AdminResponse> deactivateAdmin(@PathVariable String id) {
        AdminResponse response = adminService.deactivateAdmin(id);
        return ResponseEntity.ok(response);

    }

    @PutMapping("/{id}/activate")
    public ResponseEntity<AdminResponse> activateAdmin(@PathVariable String id) {
        AdminResponse response = adminService.activateAdmin(id);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/profile")
    public ResponseEntity<AdminResponse> updateAdminProfile(@RequestPart("data") UpdateAdminProfileRequest request,
            @RequestPart(value = "profileImage", required = false) MultipartFile profileImage,
            Authentication authentication) throws IOException {
        String id = (String) authentication.getDetails();
        AdminResponse response = adminService.adminUpdateProfile(id, request, profileImage);
        return ResponseEntity.ok(response);
    }

}
