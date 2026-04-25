package car_rental.event;


import car_rental.dto.response.NotificationResponse;
import lombok.Getter;
import org.springframework.context.ApplicationEvent;

@Getter
public class NotificationEvent
        extends ApplicationEvent {

    private final String recipientId;
    private final NotificationResponse notification;

    public NotificationEvent(
            Object source,
            String recipientId,
            NotificationResponse notification) {
        super(source);
        this.recipientId  = recipientId;
        this.notification = notification;
    }
} 
