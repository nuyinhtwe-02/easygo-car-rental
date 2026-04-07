package car_rental.service;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.databind.ObjectMapper;

import car_rental.dto.helper.TempAdminData;
import car_rental.dto.request.CreateAdminRequest;
import car_rental.dto.request.UpdateAdminProfileRequest;
import car_rental.dto.request.VerifyEmailRequest;
import car_rental.dto.response.AdminResponse;
import car_rental.model.Admin;
import car_rental.model.OtpToken;
import car_rental.model.OtpToken.UserType;
import car_rental.repository.AdminRepository;
import car_rental.repository.OtpTokenRepository;
import car_rental.util.IdGenerator;
import jakarta.validation.constraints.Email;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final AdminRepository adminRepository;
    private final OtpTokenRepository otpTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final FileStorageService fileStorageService;
    ObjectMapper objectMapper = new ObjectMapper();

    public void createAdmin(String creatorId, CreateAdminRequest request) throws Exception {

        if (adminRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Admin account already exists with this email.");
        }
        TempAdminData tempAdminData = TempAdminData.builder().fullName(request.getFullName())
                .email(request.getEmail()).phone(request.getPhone()).creatorId(creatorId).build();
        String tempDataJson = objectMapper.writeValueAsString(tempAdminData);
        String otp = String.format("%06d", new Random().nextInt(999999));
        otpTokenRepository.deleteByEmail(request.getEmail());
        otpTokenRepository.save(OtpToken.builder().email(request.getEmail()).otp(otp).userType(UserType.ADMIN)
                .tempData(tempDataJson).expiresAt(LocalDateTime.now().plusMinutes(10)).isUsed(false).build());
        emailService.sendAdminOtpEmail(request.getEmail(), request.getFullName(), otp);

    }

    public AdminResponse verifyAndCreateAdmin(VerifyEmailRequest request) throws Exception {

        OtpToken otpToken = otpTokenRepository.findByEmailAndOtpAndIsUsedFalse(request.getEmail(), request.getOtp())
                .orElseThrow(() -> new RuntimeException("Invalid OTP"));

        if (otpToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("OTP Expired");

        }

        TempAdminData tempAdminData = objectMapper.readValue(otpToken.getTempData(), TempAdminData.class);
        String adminId = IdGenerator.simple("ADM", adminRepository.count());
        String tempPassword = "Admin@1234";
        Admin creator_admin = adminRepository.findById(tempAdminData.getCreatorId())
                .orElseThrow(() -> new RuntimeException("Creater Admin does not exist"));

        Admin newAdmin = Admin.builder().id(adminId).fullName(tempAdminData.getFullName())
                .email(tempAdminData.getEmail()).password(passwordEncoder.encode(tempPassword))
                .phone(tempAdminData.getPhone()).role(Admin.Role.ADMIN).isFirstLogin(true).isActive(true)
                .createdBy(creator_admin).createdAt(LocalDateTime.now()).build();

        adminRepository.save(newAdmin);
        otpToken.setIsUsed(true);
        otpTokenRepository.save(otpToken);
        emailService.sendAdminCredentials(tempAdminData.getEmail(), tempAdminData.getFullName(), tempPassword);
        return AdminResponse.builder().id(adminId).fullName(tempAdminData.getFullName())
                .email(tempAdminData.getEmail())
                .phone(tempAdminData.getPhone()).role(Admin.Role.ADMIN.name()).isFirstLogin(true).isActive(true)
                .createdAt(LocalDateTime.now().toString()).build();

    }

    public List<AdminResponse> getAllAdmins() {

        return adminRepository.findAll().stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public AdminResponse mapToResponse(Admin admin) {
        return AdminResponse.builder().id(admin.getId()).fullName(admin.getFullName()).email(admin.getEmail())
                .phone(admin.getPhone()).profileImage(admin.getProfileImage()).role(admin.getRole().name())
                .isFirstLogin(admin.getIsFirstLogin()).isActive(admin.getIsActive())
                .createdAt(admin.getCreatedAt().toString()).build();
    }

    public AdminResponse getAdminById(String adminId) {
        Admin admin = adminRepository.findById(adminId).orElseThrow(() -> new RuntimeException("Admin not found"));
        return mapToResponse(admin);
    }

    public AdminResponse deactivateAdmin(String adminId) {
        Admin admin = adminRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException(
                        "Admin not found"));

        if (admin.getRole() == Admin.Role.SUPER_ADMIN) {
            throw new RuntimeException("Cannot deactivate Super Admin");
        }

        if (!admin.getIsActive()) {
            throw new RuntimeException("Admin is already deactivated");
        }
        admin.setIsActive(false);
        adminRepository.save(admin);
        return mapToResponse(admin);

    }

    public AdminResponse activateAdmin(String adminId) {
        Admin admin = adminRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException(
                        "Admin not found"));

        if (admin.getIsActive()) {
            throw new RuntimeException("Admin is already active.");
        }
        admin.setIsActive(true);
        adminRepository.save(admin);
        return mapToResponse(admin);

    }

    public AdminResponse adminUpdateProfile(String adminId, UpdateAdminProfileRequest request,
            MultipartFile profileImage) throws IOException {

        Admin admin = adminRepository.findById(adminId).orElseThrow(() -> new RuntimeException("Admin not found."));
        admin.setFullName(request.getFullName());
        admin.setPhone(request.getPhone());

        if (profileImage != null && !profileImage.isEmpty()) {
            if (admin.getProfileImage() != null) {
                fileStorageService.deleteFile(admin.getProfileImage());
            }
            String imagePath = fileStorageService.saveFileWithId(profileImage, "profiles", adminId);
            admin.setProfileImage(imagePath);

        }
        adminRepository.save(admin);
        return mapToResponse(admin);

    }
}