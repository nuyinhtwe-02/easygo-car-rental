package car_rental.dto.response;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecentBookingResponse {

    private String id;
    private String customerName;
    private String carInfo;
    private Integer totalAmount;
    private String status;
    private LocalDateTime createdAt;

}
