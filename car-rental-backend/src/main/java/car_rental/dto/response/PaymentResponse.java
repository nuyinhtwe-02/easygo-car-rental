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
public class PaymentResponse {

    private String id;
    private String bookingId;
    private String customerName;
    private String carInfo;
    private Integer amount;
    private String paymentScreenshot;
    private String paymentType;
    private String status;
    private String verifiedBy;
    private LocalDateTime paymentDate;
    private String paymentMethod;
    private String referenceNo;

}
