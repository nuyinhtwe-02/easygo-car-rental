package car_rental.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Notification {

	@Id
	private String id;

	@Column(name = "recipient_id", nullable = false)
	private String recipientId;

	@Enumerated(EnumType.STRING)
	@Column(name = "recipient_type", nullable = false)
	private RecipientType recipientType;

	@Column(nullable = false)
	private String title;

	@Column(nullable = false)
	private String message;

	@Enumerated(EnumType.STRING)
	private NotificationType type;

	@Column(name = "reference_id")
	private String referenceId; // Related record ID (booking, payment, return)

	@Column(name = "is_read")
	@Builder.Default
	private Boolean isRead = false;

	@Column(name = "created_at")
	@Builder.Default
	private LocalDateTime createdAt = LocalDateTime.now();

	public enum RecipientType {

		ADMIN, CUSTOMER

	}

	public enum NotificationType {

		BOOKING_CREATED, BOOKING_APPROVED, BOOKING_REJECTED, BOOKING_CANCELLED, PAYMENT_SUBMITTED, PAYMENT_VERIFIED,
		PAYMENT_REJECTED, RETURN_RECORDED, LATE_FEE_CREATED

	}

}