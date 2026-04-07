package car_rental.dto.response;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CarVariantResponse {
    private String id;
    private String brandId;
    private String brandName;
    private String categoryId;
    private String categoryName;
    private String modelId;
    private String modelName;
    private Integer year;
    private String color;
    private Integer seats;
    private String fuelType;
    private String transmission;
    private Integer pricePerDay;
    private Integer pricePerHour;
    private BigDecimal penaltyRate;
    private String description;
    private String imageUrl;
    private Integer availableCarsCount;
    private Boolean isDeleted;
    private String createdAt;

}
