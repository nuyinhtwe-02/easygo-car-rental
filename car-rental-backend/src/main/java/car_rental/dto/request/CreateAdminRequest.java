package car_rental.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class CreateAdminRequest {

    @NotBlank(message = "Fullname is required")
    private String fullName;
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;
    @Pattern(regexp = "^[0-9]{9,11}$", message = "Phone number must be 9 to 11 digits ")
    private String phone;

}
