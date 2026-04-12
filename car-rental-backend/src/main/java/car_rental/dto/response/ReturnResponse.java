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
public class ReturnResponse {

    private String id;
    private String bookingId;
    private String customerName;
    private String registrationNumber;
    private String carInfo;
    private LocalDateTime expectedReturn;
    private LocalDateTime actualReturn;
    private Boolean isLate;
    private Integer lateHours;
    private Integer lateDays;
    private Integer lateFee;
    private String conditionNote;
    private LocalDateTime createdAt;

}
