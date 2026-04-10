package car_rental.dto.response;

import java.time.LocalDate;
import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CarResponse {
    private String id;
    private String variantId;
    private String brandName;
    private String modelName;
    private String color;
    private String registrationNumber;
    private String status;
    private String createdAt;
    private Boolean isDeleted;

}
