package car_rental.controller;

import car_rental.dto.request.ReturnRequest;
import car_rental.dto.response.ReturnResponse;
import car_rental.service.ReturnService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/returns")
@RequiredArgsConstructor

public class ReturnController {
    private final ReturnService returnService;

    // @PostMapping("/admin/{bookingId}")
    // public ResponseEntity<ReturnResponse> submitReturn(Authentication authentication,
    //         @RequestBody ReturnRequest request) {
    //     // TODO: process POST request
    //     String customerId = (String) authentication.getDetails();

    //     return ResponseEntity.ok(returnService.submitReturn(customerId, request));
    // } 
    @PostMapping("/admin/{bookingId}")
     public ResponseEntity<ReturnResponse> createReturn(
        @PathVariable String bookingId,
        @Valid @RequestBody ReturnRequest request,
        Authentication authentication) {

    String adminId = (String) authentication.getDetails();
    ReturnResponse response = returnService
            .createReturn(bookingId, request);
    return ResponseEntity.ok(response);
}

    @GetMapping("/customer")
    public ResponseEntity<List<ReturnResponse>> getMyReturns(Authentication authentication) {
        String customerId = (String) authentication.getDetails();
        return ResponseEntity.ok(returnService.getMyReturns(customerId));
    }

    @GetMapping("/admin")
    public ResponseEntity<List<ReturnResponse>> getAllReturns() {
        return ResponseEntity.ok(returnService.getAllReturns());
    }

    @GetMapping("/admin/{id}")
    public ResponseEntity<ReturnResponse> getReturnByid(@PathVariable String id) {
        return ResponseEntity.ok(returnService.getReturnById(id));

    }

}
