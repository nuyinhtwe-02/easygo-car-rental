package car_rental.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import car_rental.dto.response.CustomerManagementResponse;
import car_rental.service.CustomerManagementService;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping("/api/customers/admin")
@RequiredArgsConstructor
public class CustomerManagementController {

    private final CustomerManagementService customerManagementService;

    @GetMapping
    public ResponseEntity<List<CustomerManagementResponse>> getAllCustomers() {
        return ResponseEntity.ok(customerManagementService.getAllCustomers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CustomerManagementResponse> getCustomerById(@PathVariable String id) {
        return ResponseEntity.ok(customerManagementService.getCustomerById(id));
    }

    @PatchMapping("/{id}/toggle-active")
    public ResponseEntity<CustomerManagementResponse> toggleActive(@PathVariable String id) {
        return ResponseEntity.ok(customerManagementService.toggleActive(id));
    }

}
