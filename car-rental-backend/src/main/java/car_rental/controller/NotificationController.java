package car_rental.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import car_rental.dto.response.NotificationResponse;
import car_rental.security.JwtUtil;
import car_rental.service.NotificationService;
import car_rental.service.SseService;
import lombok.RequiredArgsConstructor;

import java.util.List;
import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

	private final NotificationService notificationService;

	private final SseService sseService;

	private final JwtUtil jwtUtil;

	@GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
	public SseEmitter stream(@RequestParam String token) {
		try {

			if (!jwtUtil.validateToken(token)) {
				throw new RuntimeException("Invalid token");
			}
			String userId = jwtUtil.extractId(token);
			return sseService.subscribe(userId);

		}
		catch (Exception e) {
			throw new RuntimeException("Unauthorized");
		}
	}

	@GetMapping
	public ResponseEntity<List<NotificationResponse>> getMyNotifications(Authentication authentication) {
		String id = (String) authentication.getDetails();
		return ResponseEntity.ok(notificationService.getMyNotifications(id));
	}

	@GetMapping("/unread-count")
	public ResponseEntity<Map<String, Long>> getUnreadCount(Authentication authentication) {
		String id = (String) authentication.getDetails();
		long count = notificationService.getUnreadCount(id);
		return ResponseEntity.ok(Map.of("count", count));
	}

	@PutMapping("/{id}/read")
	public ResponseEntity<String> markAsRead(@PathVariable String id) {
		// TODO: process PUT request
		notificationService.markAsRead(id);
		return ResponseEntity.ok("Marked as read");
	}

	@PutMapping("/read-all")
	public ResponseEntity<String> markAllAsRead(Authentication authentication) {
		// TODO: process PUT request
		String id = (String) authentication.getDetails();
		notificationService.markAllAsRead(id);
		return ResponseEntity.ok("All marked as read");
	}

}
