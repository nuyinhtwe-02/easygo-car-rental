package car_rental.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import car_rental.dto.response.NotificationResponse;
import car_rental.model.Notification;
import car_rental.repository.NotificationRepository;
import car_rental.util.IdGenerator;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class NotificationService {

	private final NotificationRepository notificationRepository;

	private final SseService sseService;

	public void create(String recipientId, Notification.RecipientType recipientType, String title, String message,
			Notification.NotificationType type, String referenceId) {
		String id = IdGenerator.simple("NTF", notificationRepository.count());
		Notification notification = Notification.builder()
			.id(id)
			.recipientId(recipientId)
			.recipientType(recipientType)
			.title(title)
			.message(message)
			.type(type)
			.referenceId(referenceId)
			.isRead(false)
			.build();
		notificationRepository.save(notification);
		NotificationResponse response = mapToResponse(notification);
		sseService.sendToUser(recipientId, "notification", response);
	}

	public List<NotificationResponse> getMyNotifications(String recipientId) {
		return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(recipientId)
			.stream()
			.map(this::mapToResponse)
			.collect(Collectors.toList());
	}

	public long getUnreadCount(String recipientId) {
		return notificationRepository.countByRecipientIdAndIsReadFalse(recipientId);
	}

	public NotificationResponse mapToResponse(Notification n) {
		return NotificationResponse.builder()
			.id(n.getId())
			.title(n.getTitle())
			.message(n.getMessage())
			.type(n.getType().name())
			.referenceId(n.getReferenceId())
			.isRead(n.getIsRead())
			.createdAt(n.getCreatedAt().toString())
			.build();
	}

}