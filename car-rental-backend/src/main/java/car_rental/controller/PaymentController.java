package car_rental.controller;

import car_rental.repository.PaymentRepository;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import car_rental.dto.request.PaymentRequest;
import car_rental.dto.response.PaymentResponse;
import car_rental.service.PaymentService;
import lombok.RequiredArgsConstructor;

import java.io.IOException;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/customer")
    public ResponseEntity<PaymentResponse> submitPayment(@RequestPart("data") PaymentRequest request,
            @RequestPart(value = "screenshot", required = false) MultipartFile screenshot,
            Authentication authentication) throws IOException {
        // TODO: process POST request
        String customerId = (String) authentication.getDetails();

        return ResponseEntity.ok(paymentService.submitPayment(customerId, request, screenshot));
    }

    @GetMapping("/customer")
    public ResponseEntity<List<PaymentResponse>> getMyPayments(Authentication authentication) {

        String customerId = (String) authentication.getDetails();
        return ResponseEntity.ok(paymentService.getMyPayments(customerId));
    }

    @GetMapping("/customer/{id}")
    public ResponseEntity<PaymentResponse> getMyPaymentById(Authentication authentication, @PathVariable String id) {
        String customerId = (String) authentication.getDetails();
        return ResponseEntity.ok(paymentService.getMyPaymentId(customerId, id));
    }

    @GetMapping("/admin")
    public ResponseEntity<List<PaymentResponse>> getAllPayments(@RequestParam(required = false) String status) {
        return ResponseEntity.ok(paymentService.getAllPayments(status));
    }

    @GetMapping("/admin/{id}")
    public ResponseEntity<PaymentResponse> getPaymentById(@PathVariable String id) {
        return ResponseEntity.ok(paymentService.getPaymentId(id));
    }

    @PatchMapping("/admin/{id}/verify")
    public ResponseEntity<PaymentResponse> verifyPayment(Authentication authentication, @PathVariable String id) {

        String adminId = (String) authentication.getDetails();
        return ResponseEntity.ok(paymentService.verifyPayment(adminId, id));

    }

    @PatchMapping("/admin/{id}/reject")
    public ResponseEntity<PaymentResponse> rejectPayment(@PathVariable String id) {
        return ResponseEntity.ok(paymentService.rejectPayment(id));

    }

}
