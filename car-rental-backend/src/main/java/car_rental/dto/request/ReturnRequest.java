package car_rental.dto.request;

import java.time.LocalDateTime;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReturnRequest {
    // @NotBlank(message = "Booking is required.")
    // private String bookingId;
    @NotNull(message = "Return date is required.")
    private LocalDateTime actualReturn;
    private String conditionNote;

}
