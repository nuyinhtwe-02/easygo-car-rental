package car_rental.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class UpdateCustomerProfileRequest {
    private String fullName;
    @Pattern(regexp = "^[0-9]{9,11}$", message = "Phone number must be 9 to 11 digits")
    private String phone;
    private String address;

}
