package car_rental.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import car_rental.dto.response.DashboardStatsResponse;
import car_rental.dto.response.RecentBookingResponse;
import car_rental.dto.response.RecentPaymentResponse;
import car_rental.service.DashboardService;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> getStats() {
        return ResponseEntity.ok(dashboardService.getstats());
    }

    @GetMapping("/recent-bookings")
    public ResponseEntity<List<RecentBookingResponse>> getRecentBookings() {
        return ResponseEntity.ok(dashboardService.getRecentBookings());
    }

    @GetMapping("/recent-payments")
    public ResponseEntity<List<RecentPaymentResponse>> getRecentPayments() {
        return ResponseEntity.ok(dashboardService.getRecentPayments());
    }

}
