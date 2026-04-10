package car_rental.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import car_rental.dto.request.CarRequest;
import car_rental.dto.response.CarResponse;
import car_rental.service.CarService;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PutMapping;

@RestController
@RequestMapping("/api/cars")
@RequiredArgsConstructor
public class CarController {

    private final CarService carService;

    @PostMapping
    public ResponseEntity<CarResponse> createCar(@RequestBody CarRequest request) {
        // TODO: process POST request

        return ResponseEntity.ok(carService.createCar(request));
    }

    @GetMapping
    public ResponseEntity<List<CarResponse>> getAllCars() {
        return ResponseEntity.ok(carService.getAllCars());
    }

    @GetMapping("/variant/{variantId}")
    public ResponseEntity<List<CarResponse>> getCarByVariantId(@PathVariable String variantId) {
        return ResponseEntity.ok(carService.getCarsByVariant(variantId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CarResponse> getCarById(@PathVariable String id) {
        return ResponseEntity.ok(carService.getCarById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CarResponse> updateCar(@PathVariable String id, @RequestBody CarRequest request) {
        return ResponseEntity.ok(carService.updateCar(id, request));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<CarResponse> updateCarStatus(
            @PathVariable String id,
            @RequestParam String status) {
        return ResponseEntity.ok(carService.updateCarStatus(id, status));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> toggleActive(@PathVariable String id) {
        CarResponse response = carService.toggleActive(id);
        return ResponseEntity.ok("Car " + (response.getIsDeleted() ? "deactivated " : "activated ") + "successfully.");
    }

}
