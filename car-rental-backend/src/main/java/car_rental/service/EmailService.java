package car_rental.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;
    @Value("${spring.mail.username}")
    private String fromEmail;

    public void sendOtpEmail(String toEmail, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(toEmail);
        message.setSubject("Car Rental Management System - Password Reset OTP");
        message.setText(
                "Dear User,\n\n" +
                        "We received a request to reset your password.\n\n" +
                        "Your OTP code is:\n\n" +
                        "━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                        "OTP Code: " + otp + "\n" +
                        "━━━━━━━━━━━━━━━━━━━━━━━━\n\n" +
                        "Important:\n" +
                        "- This OTP is valid for 10 minutes only\n" +
                        "- Do not share this OTP with anyone\n" +
                        "- If you did not request a password reset,\n" +
                        "  please ignore this email\n\n" +
                        "Best Regards,\n" +
                        "Car Rental Management System");
        mailSender.send(message);

    }

    public void sendVerificationEmail(String toEmail, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(toEmail);
        message.setSubject("Car Rental Management System — Email Verification");
        message.setText(
                "Dear Customer,\n\n" +
                        "Thank you for registering with Car Rental Management System.\n\n" +
                        "To verify your email address, please use the OTP code below:\n\n" +
                        "━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                        "OTP Code: " + otp + "\n" +
                        "━━━━━━━━━━━━━━━━━━━━━━━━\n\n" +
                        "Important:\n" +
                        "- This OTP is valid for 10 minutes only\n" +
                        "- Do not share this OTP with anyone\n\n" +
                        "Best Regards,\n" +
                        "Car Rental Management System");
        mailSender.send(message);
    }

    public void sendAdminOtpEmail(String toEmail, String fullName, String otp) {

        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(toEmail);
        message.setSubject("Car Rental Management System- Email Verification");
        message.setText(
                "Dear " + fullName + ",\n\n" +
                        "You have been invited to join the Car Rental Management System\n" +
                        "as an Administrator.\n\n" +
                        "To verify your email address, please use the OTP code below:\n\n" +
                        "━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                        "OTP Code: " + otp + "\n" +
                        "━━━━━━━━━━━━━━━━━━━━━━━━\n\n" +
                        "Click the link below to verify your email:\n" +
                        "http://localhost:5173/admin/verify-email?email=" + toEmail + "\n\n" +
                        "Important:\n" +
                        "- This OTP is valid for 10 minutes only\n" +
                        "- Do not share this OTP with anyone\n" +
                        "- If you did not expect this email, please ignore it\n\n" +
                        "Best Regards,\n" +
                        "Car Rental Management System");
        mailSender.send(message);
    }

    public void sendAdminCredentials(String toEmail, String fullName, String tempPassword) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(fromEmail);
        message.setTo(toEmail);
        message.setSubject("Car Rental Management System - Admin Credentials");
        message.setText(
                "Dear " + fullName + ",\n\n" +
                        "Your administrator account has been successfully created.\n" +
                        "Below are your login credentials:\n\n" +
                        "━━━━━━━━━━━━━━━━━━━━━━━━\n" +
                        "Login URL:  http://localhost:5173/admin/login\n" +
                        "Email:      " + toEmail + "\n" +
                        "Password:   " + tempPassword + "\n" +
                        "━━━━━━━━━━━━━━━━━━━━━━━━\n\n" +
                        "Important:\n" +
                        "- You will be required to change your password on first login\n" +
                        "- Do not share your password with anyone\n" +
                        "- If you did not request this account, please contact\n" +
                        "  your system administrator immediately\n\n" +
                        "Best Regards,\n" +
                        "Car Rental Management System");
        mailSender.send(message);

    }

}
