package car_rental.dto.response;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationResponse {

	private String id;

	private String title;

	private String message;

	private String type;

	private String referenceId;

	private Boolean isRead;

	private String createdAt;

}
