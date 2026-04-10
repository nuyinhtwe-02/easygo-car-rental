package car_rental.dto.request;

import car_rental.model.Car;
import jakarta.validation.constraints.NotBlank;
import lombok.Builder;
import lombok.Data;

@Data

public class CarRequest {
    @NotBlank(message = "Vriant is required")
    private String variantId;
    @NotBlank(message = "Registration number is required")
    private String registrationNumber;
    private String status = "AVAILABLE";

}
