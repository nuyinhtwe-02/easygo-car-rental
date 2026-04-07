package car_rental.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import car_rental.dto.request.CarModelRequest;
import car_rental.dto.response.CarModelResponse;
import car_rental.model.Brand;
import car_rental.model.CarModel;
import car_rental.repository.BrandRepository;
import car_rental.repository.CarModelRepository;
import car_rental.util.IdGenerator;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CarModelService {
    private final CarModelRepository carModelRepository;
    private final BrandRepository brandRepository;

    public CarModelResponse createCarModel(CarModelRequest request) {
        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new RuntimeException("Brand not found"));
        if (carModelRepository.existsByNameAndBrand_Id(request.getName(), request.getBrandId())) {
            throw new RuntimeException("Model already exists for this brand");
        }

        String id = IdGenerator.simple("MDL", carModelRepository.count());
        CarModel carModel = CarModel.builder().id(id).name(request.getName()).brand(brand).build();
        carModelRepository.save(carModel);
        return mapTModelResponse(carModel);

    }

    public List<CarModelResponse> getAllModels() {
        return carModelRepository.findByIsDeletedFalse().stream().map(this::mapTModelResponse)
                .collect(Collectors.toList());
    }

    public List<CarModelResponse> getModelsByBrand(String brandId) {
        return carModelRepository.findByBrand_IdAndIsDeletedFalse(brandId).stream().map(this::mapTModelResponse)
                .collect(Collectors.toList());
    }

    public CarModelResponse getModelById(String id) {
        CarModel carModel = carModelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Car Model not found."));
        return mapTModelResponse(carModel);

    }

    public CarModelResponse updateModel(String id, CarModelRequest request) {
        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new RuntimeException("Brand not found."));

        CarModel carModel = carModelRepository.findById(id).orElseThrow(() -> new RuntimeException("Model not found."));
        if (carModel.getIsDeleted() == true) {
            throw new RuntimeException("Car Model has been deleted");
        }
        if (carModelRepository.existsByNameAndBrand_IdAndIsDeletedFalse(request.getName(), request.getBrandId())) {
            throw new RuntimeException("Model already exists for this brand.");
        }

        carModel.setName(request.getName());
        carModel.setBrand(brand);
        carModelRepository.save(carModel);
        return mapTModelResponse(carModel);
    }

    public CarModelResponse toggleActive(String id) {
        CarModel carModel = carModelRepository.findById(id).orElseThrow(() -> new RuntimeException("Model not found."));
        carModel.setIsDeleted(!carModel.getIsDeleted());
        carModelRepository.save(carModel);
        return mapTModelResponse(carModel);
    }

    public CarModelResponse mapTModelResponse(CarModel model) {
        return CarModelResponse.builder().id(model.getId()).name(model.getName()).brandId(model.getBrand().getId())
                .brandName(model.getBrand().getName()).isDeleted(model.getIsDeleted()).build();
    }

}
