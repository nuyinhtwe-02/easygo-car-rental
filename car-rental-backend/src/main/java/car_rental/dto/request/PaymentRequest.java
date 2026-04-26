package car_rental.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class PaymentRequest {

	@NotBlank(message = "Booking is required.")
	private String bookingId;

	@NotBlank(message = "Payment method is required.")
	private String paymentMethod;

	private String referenceNo;

    private String paymentType;

}
