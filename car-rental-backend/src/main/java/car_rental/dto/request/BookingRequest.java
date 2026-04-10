package car_rental.dto.request;

import java.time.LocalDateTime;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class BookingRequest {

    @NotBlank(message = "Car is required.")
    private String carId;
    @NotBlank(message = "Rental type is required.")
    private String rentalType;
    @NotBlank(message = "Start date is required.")
    private LocalDateTime startDate;
    @NotBlank(message = "End date is required.s")
    private LocalDateTime endDate;

}
