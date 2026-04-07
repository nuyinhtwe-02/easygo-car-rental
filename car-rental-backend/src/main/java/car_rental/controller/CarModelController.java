package car_rental.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import car_rental.dto.request.CarModelRequest;
import car_rental.dto.response.CarModelResponse;
import car_rental.service.CarModelService;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PutMapping;

@RestController
@RequestMapping("/api/models")
@RequiredArgsConstructor
public class CarModelController {

    private final CarModelService carModelService;

    @PostMapping
    public ResponseEntity<CarModelResponse> createCarModel(@RequestBody CarModelRequest request) {
        // TODO: process POST request
        CarModelResponse response = carModelService.createCarModel(request);

        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<CarModelResponse>> getAllModels() {
        return ResponseEntity.ok(carModelService.getAllModels());
    }

    @GetMapping("/brand/{brandId}")
    public ResponseEntity<List<CarModelResponse>> getModelsByBrand(@PathVariable String brandId) {
        List<CarModelResponse> responses = carModelService.getModelsByBrand(brandId);
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CarModelResponse> getModelById(@PathVariable String id) {
        // TODO: process PUT request

        CarModelResponse response = carModelService.getModelById(id);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CarModelResponse> updateCarModel(@PathVariable String id,
            @RequestBody CarModelRequest request) {
        // TODO: process PUT request

        CarModelResponse response = carModelService.updateModel(id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> toggleActive(@PathVariable String id) {
        CarModelResponse response = carModelService.toggleActive(id);
        return ResponseEntity
                .ok("Model " + (response.getIsDeleted() ? "deactivated " : "activated ") + "successfully.");
    }

}
