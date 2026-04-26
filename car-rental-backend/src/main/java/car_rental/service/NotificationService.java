package car_rental.service;

import car_rental.dto.response.NotificationResponse;
import car_rental.event.NotificationEvent;
import car_rental.model.Notification;
import car_rental.repository.NotificationRepository;
import car_rental.util.IdGenerator;
import lombok.RequiredArgsConstructor;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

  
    private final ApplicationEventPublisher eventPublisher;

    public void create(
            String recipientId,
            Notification.RecipientType recipientType,
            String title,
            String message,
            Notification.NotificationType type,
            String referenceId) {

           String id = "NTF-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();


        Notification notification = Notification.builder()
                .id(id)
                .recipientId(recipientId)
                .recipientType(recipientType)
                .title(title)
                .message(message)
                .type(type)
                .referenceId(referenceId)
                .isRead(false)
                .createdAt(LocalDateTime.now())
                .build();

        notificationRepository.save(notification);

        NotificationResponse response =
                mapToResponse(notification);

        eventPublisher.publishEvent(
                new NotificationEvent(
                        this,
                        recipientId,
                        response
                )
        );
    }

    public List<NotificationResponse> getMyNotifications(
            String recipientId) {
        return notificationRepository
                .findByRecipientIdOrderByCreatedAtDesc(
                        recipientId)
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public long getUnreadCount(String recipientId) {
        return notificationRepository
                .countByRecipientIdAndIsReadFalse(
                        recipientId);
    }

    public void markAsRead(String notificationId) {

        notificationRepository
                .findById(notificationId)
                .ifPresent(n -> {
                    n.setIsRead(true);
                    notificationRepository.save(n);
                });
    }

    public void markAllAsRead(String recipientId) {
        List<Notification> unread = notificationRepository
                .findByRecipientIdAndIsReadFalse(
                        recipientId);
        unread.forEach(n -> n.setIsRead(true));
        notificationRepository.saveAll(unread);
    }

    public NotificationResponse mapToResponse(
            Notification n) {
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