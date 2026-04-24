package car_rental.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.service.annotation.PatchExchange;

import car_rental.dto.request.BookingRequest;
import car_rental.dto.response.BookingResponse;
import car_rental.service.BookingService;
import lombok.RequiredArgsConstructor;

import java.net.Authenticator;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PutMapping;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping("/customer")
    public ResponseEntity<BookingResponse> createBooking(Authentication authentication,
            @RequestBody BookingRequest request) {

        // TODO: process POST request
        String customerId = (String) authentication.getDetails();
        return ResponseEntity.ok(bookingService.createBooking(customerId, request));
    }

    @GetMapping("/customer")
    public ResponseEntity<List<BookingResponse>> getMyBookings(Authentication authentication) {
        String customerId = (String) authentication.getDetails();
        return ResponseEntity.ok(bookingService.getMyBookings(customerId));
    }

    @GetMapping("/customer/{id}")
    public ResponseEntity<BookingResponse> getMyBookingId(Authentication authentication,
            @PathVariable String id) {
        String customerId = (String) authentication.getDetails();
        return ResponseEntity.ok(bookingService.getMyBookingById(customerId, id));
    }

    @PatchMapping("/customer/{id}/cancel")
    public ResponseEntity<BookingResponse> cancelBooking(Authentication authentication,
            @PathVariable String id) {
        // TODO: process PUT request
        String customerId = (String) authentication.getDetails();

        return ResponseEntity.ok(bookingService.cancelBooking(customerId, id));
    }

    @GetMapping("/admin")
    public ResponseEntity<List<BookingResponse>> getAllBookings(@RequestParam(required = false) String status,
            @RequestParam(required = false) String customerId) {
        return ResponseEntity.ok(bookingService.getAllBookings(status, customerId));
    }

    @PatchMapping("/admin/{id}/approve")
    public ResponseEntity<BookingResponse> approveBooking(Authentication authentication,
            @PathVariable String id) {
        String adminId = (String) authentication.getDetails();
        return ResponseEntity.ok(bookingService.approveBooking(adminId, id));
    }

    @PatchMapping("/admin/{id}/reject")
    public ResponseEntity<BookingResponse> rejectBooking(
            @PathVariable String id,  @RequestBody Map<String, String> body) {
                    String adminNote = body.get("adminNote");

        return ResponseEntity.ok(bookingService.rejectBooking(id, adminNote));
    }

}
