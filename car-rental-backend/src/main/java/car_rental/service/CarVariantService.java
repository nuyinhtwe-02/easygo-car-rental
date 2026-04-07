package car_rental.service;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import car_rental.dto.request.CarVariantRequest;
import car_rental.dto.response.CarModelResponse;
import car_rental.dto.response.CarVariantResponse;
import car_rental.model.Brand;
import car_rental.model.Car;
import car_rental.model.CarModel;
import car_rental.model.CarVariant;
import car_rental.model.Category;
import car_rental.repository.BrandRepository;
import car_rental.repository.CarModelRepository;
import car_rental.repository.CarRepository;
import car_rental.repository.CarVariantRepository;
import car_rental.repository.CategoryRepository;
import car_rental.util.EnumConverter;
import car_rental.util.IdGenerator;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CarVariantService {

    private final CarVariantRepository carVariantRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final CarModelRepository carModelRepository;
    private final FileStorageService fileStorageService;
    private final CarRepository carRepository;

    public CarVariantResponse createVariant(CarVariantRequest request, MultipartFile image) throws IOException {

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found."));
        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new RuntimeException("Brand not found."));
        CarModel model = carModelRepository.findById(request.getModelId())
                .orElseThrow(() -> new RuntimeException("Model not found."));

        if (request.getPricePerDay() == null && request.getPricePerHour() == null) {
            throw new RuntimeException("At least one price must be provided.");
        }
        String id = IdGenerator.simple("VAR", carVariantRepository.count());
        String imageUrl = null;
        if (image != null && !image.isEmpty()) {
            imageUrl = fileStorageService.saveFileWithId(image, "car-variants", id);
        }
        CarVariant.FuelType futelType = EnumConverter.parseEnum(CarVariant.FuelType.class, request.getFuelType(),
                "fuel type");
        CarVariant.Transmission transmission = EnumConverter.parseEnum(CarVariant.Transmission.class,
                request.getTransmission(),
                "transmission");
        CarVariant variant = CarVariant.builder().id(id).category(category).model(model).brand(brand)
                .year(request.getYear()).color(request.getColor()).seats(request.getSeats())
                .fuelType(futelType).transmission(transmission)
                .pricePerDay(request.getPricePerDay()).pricePerHour(request.getPricePerHour())
                .penaltyRate(request.getPenaltyRate() != null ? request.getPenaltyRate() : new BigDecimal("1.50"))
                .description(request.getDescription()).imageUrl(imageUrl).isDeleted(false)
                .createdAt(LocalDateTime.now()).build();
        carVariantRepository.save(variant);
        return mapToVariantResponse(variant);

    }

    public List<CarVariantResponse> getAllVariants() {
        return carVariantRepository.findByIsDeletedFalse().stream().map(this::mapToVariantResponse)
                .collect(Collectors.toList());
    }

    public CarVariantResponse getVariantById(String variantId) {
        CarVariant variant = carVariantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Car variant not found."));
        return mapToVariantResponse(variant);
    }

    public CarVariantResponse updateVariant(String variantId, CarVariantRequest request, MultipartFile image)
            throws IOException {

        CarVariant variant = carVariantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Car variant not found."));
        if (variant.getIsDeleted() == true) {
            throw new RuntimeException("Car Variant has been deleted.");
        }
        CarModel model = carModelRepository.findById(request.getModelId())
                .orElseThrow(() -> new RuntimeException("Car Model not found."));

        Brand brand = brandRepository.findById(request.getBrandId())
                .orElseThrow(() -> new RuntimeException("Brand not found."));

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found."));

        if (request.getPricePerDay() == null && request.getPricePerHour() == null) {
            throw new RuntimeException("At least one price must be provided.");
        }

        if (image != null && !image.isEmpty()) {
            if (variant.getImageUrl() != null) {
                fileStorageService.deleteFile(variant.getImageUrl());
            }
            String newImageUrl = fileStorageService.saveFileWithId(image, "car-variants", variant.getId());
            variant.setImageUrl(newImageUrl);
        }
        CarVariant.FuelType fuelType = EnumConverter.parseEnum(CarVariant.FuelType.class, request.getFuelType(),
                "fuel type");
        CarVariant.Transmission transmission = EnumConverter.parseEnum(CarVariant.Transmission.class,
                request.getTransmission(), "transmission");
        variant.setCategory(category);
        variant.setBrand(brand);
        variant.setModel(model);
        variant.setYear(request.getYear());
        variant.setColor(request.getColor());
        variant.setSeats(request.getSeats());
        variant.setFuelType(fuelType);
        variant.setTransmission(transmission);
        variant.setPricePerDay(request.getPricePerDay());
        variant.setPricePerHour(request.getPricePerHour());
        variant.setPenaltyRate(request.getPenaltyRate() != null ? request.getPenaltyRate() : new BigDecimal("1.50"));
        variant.setDescription(request.getDescription());
        carVariantRepository.save(variant);
        return mapToVariantResponse(variant);

    }

    public CarVariantResponse toggleActive(String variantId) {
        CarVariant variant = carVariantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Variant not found."));
        variant.setIsDeleted(!variant.getIsDeleted());
        carVariantRepository.save(variant);
        return mapToVariantResponse(variant);
    }

    public List<CarVariantResponse> browseAvailableVariants(String categoryId, String brandId, String fuelType,
            String transmission) {
        List<CarVariant> variants = carVariantRepository.findByIsDeletedFalse();

        return variants.stream().filter(variant -> {
            if (categoryId != null && !variant.getCategory().getId().equals(categoryId)) {
                return false;
            }
            if (brandId != null && !variant.getBrand().getId().equals(brandId)) {
                return false;
            }
            if (fuelType != null && (variant.getFuelType() == null
                    || !variant.getFuelType().name().equals(fuelType))) {
                return false;
            }
            if (transmission != null && !variant.getTransmission().name().equals(transmission)) {
                return false;
            }
            return true;

        }).filter(variant -> !carRepository.findByVariant_IdAndStatus(variant.getId(), Car.Status.AVAILABLE).isEmpty())
                .map(this::mapToVariantResponse).collect(Collectors.toList());
    }

    private CarVariantResponse mapToVariantResponse(CarVariant variant) {

        int availableCarsCount = carRepository
                .findByVariant_IdAndStatusAndIsDeletedFalse(variant.getId(), Car.Status.AVAILABLE)
                .size();
        return CarVariantResponse.builder().id(variant.getId()).categoryId(variant.getCategory().getId())
                .categoryName(variant.getCategory().getName()).brandId(variant.getBrand().getId())
                .brandName(variant.getBrand().getName()).modelId(variant.getModel().getId())
                .modelName(variant.getModel().getName()).year(variant.getYear()).color(variant.getColor())
                .seats(variant.getSeats()).fuelType(variant.getFuelType() != null
                        ? variant.getFuelType().name()
                        : null)
                .transmission(variant.getTransmission() != null
                        ? variant.getTransmission().name()
                        : null)
                .pricePerDay(variant.getPricePerDay())
                .pricePerHour(variant.getPricePerHour()).penaltyRate(variant.getPenaltyRate())
                .description(variant.getDescription()).imageUrl(variant.getImageUrl())
                .availableCarsCount(availableCarsCount)
                .isDeleted(variant.getIsDeleted()).createdAt(variant.getCreatedAt().toString()).build();
    }

}
