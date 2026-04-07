package car_rental.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CarModelRequest {
    @NotBlank(message = "Model name is required.")
    private String name;
    @NotBlank(message = "Brand is required.")
    private String brandId;

}
