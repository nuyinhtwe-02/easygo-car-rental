package car_rental.dto.request;

import java.math.BigDecimal;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CarVariantRequest {
    @NotBlank(message = "Category is required.")
    private String categoryId;
    @NotBlank(message = "Model is required.")
    private String modelId;
    @NotBlank(message = "Brand is required")
    private String brandId;
    private Integer year;
    @NotBlank(message = "Color is required")
    private String color;
    private Integer seats;
    private String fuelType;
    private String transmission;
    private Integer pricePerDay;
    private Integer pricePerHour;
    private BigDecimal penaltyRate = new BigDecimal("1.50");
    private String description;

}
