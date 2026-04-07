package car_rental.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CarModelResponse {

    private String id;
    private String name;
    private String brandId;
    private String brandName;
    private Boolean isDeleted;

}
