package car_rental.dto.request;

import java.util.List;

import car_rental.validation.ValidPassword;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CustomerRegisterRequest {
    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotBlank(message = "Password is required")
    @ValidPassword
    private String password;

    @NotBlank(message = "Confirm password is required")
    private String confirmPassword;

    @NotBlank(message = "Phone is required")
    @Pattern(regexp = "^[0-9]{9,11}$", message = "Phone number must be 9 to 11 digits and dose not contain sign.")
    private String phone;
    private String address;

    // @NotEmpty(message = "Security questions are required")
    // @Size(min = 3, max = 3, message = "Exactly 3 security questions are
    // required")
    // private List<SecurityQuestionRequest> securityQuestions;
}
