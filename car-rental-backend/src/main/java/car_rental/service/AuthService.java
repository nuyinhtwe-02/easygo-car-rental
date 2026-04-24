package car_rental.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

import javax.management.RuntimeMBeanException;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.fasterxml.jackson.databind.ObjectMapper;

import car_rental.dto.helper.TempCustomerData;
import car_rental.dto.request.AdminLoginRequest;
import car_rental.dto.request.ChangePasswordRequest;
import car_rental.dto.request.CustomerLoginRequest;
import car_rental.dto.request.CustomerRegisterRequest;
import car_rental.dto.request.ForgotPasswordRequest;
import car_rental.dto.request.ResetPasswordRequest;
import car_rental.dto.request.UpdateCustomerProfileRequest;
import car_rental.dto.request.VerifyEmailRequest;
import car_rental.dto.response.AuthResponse;
import car_rental.dto.response.CustomerResponse;
import car_rental.model.Admin;
import car_rental.model.Customer;
import car_rental.model.OtpToken;
import car_rental.repository.AdminRepository;
import car_rental.repository.CustomerRepository;
import car_rental.repository.OtpTokenRepository;
import car_rental.security.JwtUtil;
import car_rental.util.IdGenerator;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AdminRepository adminRepository;

    private final CustomerRepository customerRepository;

    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final FileStorageService fileStorageService;
    private final OtpTokenRepository otpTokenRepository;
    private final EmailService emailService;

    public AuthResponse adminLogin(AdminLoginRequest request) {
        Admin admin = adminRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        if (!admin.getIsActive()) {
            throw new RuntimeException("Account is deactivated");
        }

        if (!passwordEncoder.matches(request.getPassword(), admin.getPassword())) {
            throw new RuntimeException("Invalid Password");
        }

        String token = jwtUtil.generateToken(admin.getEmail(), admin.getId(), admin.getRole().name());

        return AuthResponse

                .builder()
                .token(token)
                .id(admin.getId())
                .fullName(admin.getFullName())
                .email(admin.getEmail())
                .role(admin.getRole().name())
                .isFirstLogin(admin.getIsFirstLogin())
                .profileImage(admin.getProfileImage())
                .build();
    }

    public void adminChangeFirstPassword(String adminId, ChangePasswordRequest request) {

        Admin admin = adminRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
        if (!passwordEncoder.matches(request.getCurrentPassword(), admin.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("New passwords do not match");
        }

        admin.setPassword(passwordEncoder.encode(request.getNewPassword()));
        admin.setIsFirstLogin(false);
        adminRepository.save(admin);

    }

    // public void adminSecurityQuestions(String adminId,
    // List<SecurityQuestionRequest> questions) {

    // Admin admin = adminRepository.findById(adminId).orElseThrow(() -> new
    // RuntimeException("Admin not found"));
    // adminSecurityQuestionRepository.deleteByAdmin_Id(adminId);
    // long[] count = { adminSecurityQuestionRepository.count() };

    // questions.forEach(q -> {
    // String questionId = IdGenerator.simple("ASQ", count[0]++);
    // AdminSecurityQuestion question =
    // AdminSecurityQuestion.builder().id(questionId).admin(admin)
    // .question(q.getQuestion())
    // .answer(q.getAnswer().toLowerCase().trim()).build();
    // adminSecurityQuestionRepository.save(question);
    // });
    // }

    public void adminForgotPassword(ForgotPasswordRequest request) {
        // Admin admin = adminRepository.findByEmail(request.getEmail())
        // .orElseThrow(() -> new RuntimeException("Admin not found"));

        String otp = String.format("%06d", new Random().nextInt(999999));
        otpTokenRepository.deleteByEmail(request.getEmail());
        otpTokenRepository.save(OtpToken.builder()
                .email(request.getEmail())
                .otp(otp)
                .userType(OtpToken.UserType.ADMIN)
                .expiresAt(LocalDateTime.now().plusMinutes(10))
                .build());
        emailService.sendOtpEmail(request.getEmail(), otp);

    }

    public void adminResetPassword(ResetPasswordRequest request) {

        OtpToken otpToken = otpTokenRepository.findByEmailAndOtpAndIsUsedFalse(request.getEmail(), request.getOtp())
                .orElseThrow(() -> new RuntimeException("Invalid OTP"));

        if (otpToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("OTP has expired");
        }

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("Password do not match");
        }
        Admin admin = adminRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Admin not found"));
        admin.setPassword(passwordEncoder.encode(request.getNewPassword()));
        adminRepository.save(admin);

        otpToken.setIsUsed(true);
        otpTokenRepository.save(otpToken);

    }

    public void customerRegister(CustomerRegisterRequest request, MultipartFile licenseFront,
            MultipartFile licenseBack)
            throws Exception {

        if (customerRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already register.");
        }

        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("Password do not match");
        }
        String customerId = IdGenerator.withDate("CUS", customerRepository.count());

        String frontPath = null;
        String backPath = null;

        if (licenseFront != null && !licenseFront.isEmpty()) {

            frontPath = fileStorageService.saveLicense(licenseFront, "front", customerId);

        }
        if (licenseBack != null && !licenseBack.isEmpty()) {

            backPath = fileStorageService.saveLicense(licenseBack, "back", customerId);

        }

        TempCustomerData tempData = TempCustomerData.builder().fullName(request.getFullName()).email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword())).phone(request.getPhone())
                .address(request.getAddress()).licenseFrontImage(frontPath).licenseBackImage(backPath).build();
        ObjectMapper mapper = new ObjectMapper();
        String tempDataJson = mapper.writeValueAsString(tempData);
        String otp = String.format("%06d", new Random().nextInt(999999));
        otpTokenRepository.deleteByEmail(request.getEmail());
        otpTokenRepository.save(OtpToken.builder()
                .email(request.getEmail())
                .otp(otp)
                .userType(OtpToken.UserType.CUSTOMER)
                .tempData(tempDataJson)
                .expiresAt(LocalDateTime.now().plusMinutes(10))
                .build());
        emailService.sendVerificationEmail((request.getEmail()), otp);

    }

    public CustomerResponse verifyEmail(VerifyEmailRequest request) throws Exception {

        OtpToken otpToken = otpTokenRepository.findByEmailAndOtpAndIsUsedFalse(request.getEmail(), request.getOtp())
                .orElseThrow(() -> new RuntimeException("Invalid Otp"));

        if (otpToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new RuntimeException(
                    "OTP expired. Please register again.");
        }
        ObjectMapper mapper = new ObjectMapper();
        TempCustomerData tempData = mapper.readValue(otpToken.getTempData(), TempCustomerData.class);
        String customerId = IdGenerator.withDate("CUS", customerRepository.count());
        Customer customer = Customer.builder()
                .id(customerId)
                .fullName(tempData.getFullName())
                .email(tempData.getEmail())
                .password(tempData.getPassword())
                .phone(tempData.getPhone())
                .address(tempData.getAddress())
                .licenseFrontImage(tempData.getLicenseFrontImage())
                .licenseBackImage(tempData.getLicenseBackImage())
                .isActive(true)
                .isVerified(true)
                .createdAt(LocalDateTime.now())
                .build();

        customerRepository.save(customer);
        otpToken.setIsUsed(true);
        otpTokenRepository.save(otpToken);
        return CustomerResponse.builder()
                .id(customer.getId())
                .fullName(customer.getFullName())
                .email(customer.getEmail())
                .phone(customer.getPhone())
                .address(customer.getAddress())
                .licenseFrontImage(customer.getLicenseFrontImage())
                .licenseBackImage(customer.getLicenseBackImage())
                .isActive(customer.getIsActive())
                .isVerified(customer.getIsVerified())
                .createdAt(customer.getCreatedAt().toString())
                .build();

    }

    public AuthResponse customerLogin(CustomerLoginRequest request) {
        Customer customer = customerRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        if (!customer.getIsActive()) {
            throw new RuntimeException("Account is deactivated");
        }
        if (!customer.getIsVerified()) {
            throw new RuntimeException(
                    "Email not verified. Please check your email for OTP.");
        }
        if (!passwordEncoder.matches(request.getPassword(), customer.getPassword())) {
            throw new RuntimeException("Invalid password");
        }

        String token = jwtUtil.generateToken(customer.getEmail(), customer.getId(), "CUSTOMER");

        return AuthResponse.builder().token(token)
                .id(customer.getId())
                .fullName(customer.getFullName())
                .email(customer.getEmail())
                .role("CUSTOMER")
                .isFirstLogin(false)
                .build();

    }

    public void customerForgotPassword(ForgotPasswordRequest request) {
        // Customer customer = customerRepository.findByEmail(request.getEmail())
        // .orElseThrow(() -> new RuntimeException("Customer not found"));

        String otp = String.format("%06d", new Random().nextInt(999999));
        otpTokenRepository.deleteByEmail(request.getEmail());
        otpTokenRepository.save(OtpToken.builder().email(request.getEmail()).otp(otp)
                .userType(OtpToken.UserType.CUSTOMER).expiresAt(LocalDateTime.now().plusMinutes(10)).build());

        emailService.sendOtpEmail(request.getEmail(), otp);

    }

    public void customerResetPassword(ResetPasswordRequest request) {

        OtpToken otpToken = otpTokenRepository.findByEmailAndOtpAndIsUsedFalse(request.getEmail(), request.getOtp())
                .orElseThrow(() -> new RuntimeException("Invalid OTP"));
        if (otpToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("OTP has expired");
        }

        Customer customer = customerRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("Passwords do not match");

        }
        String encoded = passwordEncoder.encode(request.getNewPassword());
        System.out.println("Encoded password: " + encoded);
        customer.setPassword(passwordEncoder.encode(request.getNewPassword()));
        customerRepository.save(customer);

        otpToken.setIsUsed(true);
        otpTokenRepository.save(otpToken);

    }

    public CustomerResponse customerUpdateProfile(String customerId, UpdateCustomerProfileRequest request,
            MultipartFile profileImage, MultipartFile licenseFront, MultipartFile licenseBack) throws Exception {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        customer.setFullName(request.getFullName());
        customer.setAddress(request.getAddress());
        customer.setPhone(request.getPhone());

        if (profileImage != null && !profileImage.isEmpty()) {
            if (customer.getProfileImage() != null) {
                fileStorageService.deleteFile(customer.getProfileImage());
            }

            String imagePath = fileStorageService.saveFileWithId(profileImage, "profiles", customerId);
            customer.setProfileImage(imagePath);
        }

        if (licenseFront != null && !licenseFront.isEmpty()) {
            if (customer.getLicenseFrontImage() != null) {
                fileStorageService.deleteFile(customer.getLicenseFrontImage());

            }
            String frontPath = fileStorageService.saveLicense(licenseFront, "licenses", customerId);
            customer.setLicenseFrontImage(frontPath);

        }

        if (licenseBack != null && !licenseBack.isEmpty()) {
            if (customer.getLicenseBackImage() != null) {
                fileStorageService.deleteFile(customer.getLicenseBackImage());
            }
            String backPath = fileStorageService.saveLicense(licenseBack, "back", customerId);
            customer.setLicenseBackImage(backPath);

        }

        customerRepository.save(customer);
        return CustomerResponse.builder()
                .id(customer.getId())
                .fullName(customer.getFullName())
                .email(customer.getEmail())
                .phone(customer.getPhone())
                .address(customer.getAddress())
                .profileImage(customer.getProfileImage())
                .licenseFrontImage(customer.getLicenseFrontImage())
                .licenseBackImage(customer.getLicenseBackImage())
                .isActive(customer.getIsActive())
                .isVerified(customer.getIsVerified())
                .createdAt(customer.getCreatedAt().toString())
                .build();
    }

    public void customerChangePassword(String customerId, ChangePasswordRequest request) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), customer.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("New passwords do not match");
        }

        customer.setPassword(passwordEncoder.encode(request.getNewPassword()));
        customerRepository.save(customer);
    }

}
