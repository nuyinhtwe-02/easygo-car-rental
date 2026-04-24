package car_rental.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import car_rental.dto.request.CarRequest;
import car_rental.dto.response.CarResponse;
import car_rental.model.Car;
import car_rental.model.CarVariant;
import car_rental.repository.CarRepository;
import car_rental.repository.CarVariantRepository;
import car_rental.util.EnumConverter;
import car_rental.util.IdGenerator;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CarService {

    private final CarRepository carRepository;
    private final CarVariantRepository carVariantRepository;

    public CarResponse createCar(CarRequest request) {
        CarVariant variant = carVariantRepository.findByIdAndIsDeletedFalse(request.getVariantId())
                .orElseThrow(() -> new RuntimeException("Variant not found."));
        if (carRepository.existsByRegistrationNumber(request.getRegistrationNumber())) {
            throw new RuntimeException("Registration number already exists");
        }
        String id = IdGenerator.simple("CAR", carRepository.count());
        Car.Status status = EnumConverter.parseEnum(Car.Status.class, request.getStatus(), "status");
        Car car = Car.builder().id(id).variant(variant).registrationNumber(request.getRegistrationNumber())
                .status(status).createdAt(LocalDateTime.now()).isDeleted(false).build();

        carRepository.save(car);
        return maptoCarResponse(car);

    }

    public List<CarResponse> getAllCars() {
        return carRepository.findByIsDeletedFalse().stream().map(this::maptoCarResponse).collect(Collectors.toList());
    }

    public CarResponse getCarById(String carId) {
        Car car = carRepository.findById(carId).orElseThrow(() -> new RuntimeException("Car not found"));
        return maptoCarResponse(car);
    }

    public List<CarResponse> getCarsByVariant(String variantId) {
        return carRepository.findByVariant_IdAndIsDeletedFalse(variantId).stream().map(this::maptoCarResponse)
                .collect(Collectors.toList());
    }

    public CarResponse updateCarStatus(String id, String status) {
        Car car = carRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Car not found."));
        car.setStatus(Car.Status.valueOf(status));
        carRepository.save(car);
        return maptoCarResponse(car);
    }

    public CarResponse updateCar(String id, CarRequest request) {
        Car car = carRepository.findById(id).orElseThrow(() -> new RuntimeException("Car not found"));
        if (car.getStatus() == Car.Status.RENTED) {
            throw new RuntimeException("Car is rented");
        }
        if (!car.getRegistrationNumber().equals(request.getRegistrationNumber()) &&
                carRepository.existsByRegistrationNumber(request.getRegistrationNumber())) {
            throw new RuntimeException("Registration number already exists.");
        }
        car.setStatus(Car.Status.valueOf(request.getStatus()));
        car.setRegistrationNumber(request.getRegistrationNumber());
        CarVariant variant = carVariantRepository.findByIdAndIsDeletedFalse(request.getVariantId())
                .orElseThrow(() -> new RuntimeException("Variant not found." + request.getVariantId()));

        car.setVariant(variant);
        carRepository.save(car);
        return maptoCarResponse(car);

    }

    public CarResponse toggleActive(String carId) {
        Car car = carRepository.findById(carId).orElseThrow(() -> new RuntimeException("Car not found."));
        car.setIsDeleted(!car.getIsDeleted());
        carRepository.save(car);
        return maptoCarResponse(car);
    }

    private CarResponse maptoCarResponse(Car car) {
        return CarResponse.builder().id(car.getId()).brandName(car.getVariant().getBrand().getName())
                .modelName(car.getVariant().getModel().getName()).variantId(car.getVariant().getId())
                .registrationNumber(car.getRegistrationNumber()).status(car.getStatus().name()).color(car.getVariant().getColor())
                .createdAt(car.getCreatedAt().toString()).isDeleted(car.getIsDeleted()).build();
    }

}
