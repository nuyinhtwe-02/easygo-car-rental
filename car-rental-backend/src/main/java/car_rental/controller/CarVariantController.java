package car_rental.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import car_rental.dto.request.CarVariantRequest;
import car_rental.dto.response.CarVariantResponse;
import car_rental.service.CarVariantService;
import lombok.RequiredArgsConstructor;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PutMapping;

@RestController
@RequestMapping("/api/variants")
@RequiredArgsConstructor
public class CarVariantController {

    private final CarVariantService carVariantService;

    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<CarVariantResponse> createVariant(@RequestPart("variant") CarVariantRequest request,
            @RequestPart(value = "carImage", required = false) MultipartFile image) throws Exception {
        // TODO: process POST request

        CarVariantResponse response = carVariantService.createVariant(request, image);
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<List<CarVariantResponse>> getAllVariants() {
        List<CarVariantResponse> responses = carVariantService.getAllVariants();

        return ResponseEntity.ok(responses);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CarVariantResponse> getVariantById(@PathVariable String id) {
        CarVariantResponse response = carVariantService.getVariantById(id);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CarVariantResponse> updateVariant(@PathVariable String id,
            @RequestPart("variant") CarVariantRequest request,
            @RequestPart(value = "carImage", required = false) MultipartFile image) throws Exception {

        CarVariantResponse response = carVariantService.updateVariant(id, request, image);
        // TODO: process PUT request

        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> toggleActive(@PathVariable String id) {
        CarVariantResponse variantResponse = carVariantService.toggleActive(id);
        return ResponseEntity
                .ok("Variant " + (variantResponse.getIsDeleted() ? "deactivated " : "activated ") + "successfully.");

    }

    @GetMapping("/browse")
    public ResponseEntity<List<CarVariantResponse>> browseVariants(@RequestParam(required = false) String categoryId,
            @RequestParam(required = false) String brandId, @RequestParam(required = false) String fuelType,
            @RequestParam(required = false) String transmission) {

        List<CarVariantResponse> responses = carVariantService.browseAvailableVariants(categoryId, brandId, fuelType,
                transmission);
        return ResponseEntity.ok(responses);
    }

}
