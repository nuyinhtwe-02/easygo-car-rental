package car_rental.dto.response;

import java.time.LocalDateTime;

import car_rental.model.Admin;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class BookingResponse {
    private String id;
    private String customerId;
    private String customerName;
    private String carId;
    private String brandName;
    private String modelName;
    private String color;
    private String registrationNumber;
    private String rentalType;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private Integer totalAmount;
    private String status;
    private String adminNote;
    private String approvedBy;
    private String createdAt;

    private String returnId;
    private  Boolean isReturned;
    private Integer lateFee;
    private Boolean isLate;

}
