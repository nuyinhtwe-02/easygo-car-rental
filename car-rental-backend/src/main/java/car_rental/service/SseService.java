package car_rental.service;

import car_rental.dto.response.NotificationResponse;
import car_rental.event.NotificationEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method
        .annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class SseService {

    private final Map<String, SseEmitter> emitters =
            new ConcurrentHashMap<>();

    public SseEmitter subscribe(String userId) {

        SseEmitter existing = emitters.get(userId);
        if (existing != null) {
            existing.complete();
            emitters.remove(userId);
        }

        SseEmitter emitter = new SseEmitter(600_000L);

        emitter.onCompletion(() ->
                emitters.remove(userId));
        emitter.onTimeout(() ->
                emitters.remove(userId));
        emitter.onError(e ->
                emitters.remove(userId));

        emitters.put(userId, emitter);

        try {
            emitter.send(
                SseEmitter.event()
                    .name("connected")
                    .data("Connected: " + userId)
            );
        } catch (IOException e) {
            emitters.remove(userId);
        }

        System.out.println(
            "SSE connected: " + userId +
            " | Total: " + emitters.size());

        return emitter;
    }

 
    @Async
    @EventListener
    public void handleNotificationEvent(
            NotificationEvent event) {

        sendToUser(
            event.getRecipientId(),
            "notification",
            event.getNotification()
        );
    }

    public void sendToUser(
            String userId,
            String eventName,
            Object data) {

        SseEmitter emitter = emitters.get(userId);
        if (emitter == null) {
            System.out.println(
                "No SSE connection for: " + userId);
            return;
        }

        try {
            emitter.send(
                SseEmitter.event()
                    .name(eventName)
                    .data(data)
            );
            System.out.println(
                "SSE sent to: " + userId);
        } catch (IOException e) {
            emitters.remove(userId);
            System.out.println(
                "SSE failed for: " + userId +
                " — removed");
        }
    }

    public void sendToUsers(
            List<String> userIds,
            String eventName,
            Object data) {
        userIds.forEach(id ->
                sendToUser(id, eventName, data));
    }

    public boolean isConnected(String userId) {
        return emitters.containsKey(userId);
    }

    public int getConnectedCount() {
        return emitters.size();
    }
}