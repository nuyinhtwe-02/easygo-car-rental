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
public class RecentPaymentResponse {

    private String id;
    private String customerName;
    private String carInfo;
    private Integer amount;
    private String paymentMethod;
    private String paymentType;
    private String status;
    private LocalDateTime paymentDate;

}
