package car_rental.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import car_rental.model.Car;

@Repository
public interface CarRepository extends JpaRepository<Car, String> {
    List<Car> findByVariant_Id(String variantId);

    List<Car> findByStatus(Car.Status status);

    List<Car> findByVariant_IdAndStatus(String variantId, Car.Status status);

    boolean existsByRegistrationNumber(String registrationNumber);

    List<Car> findByIsDeletedFalse();

    List<Car> findByVariant_IdAndIsDeletedFalse(String variantId);

    List<Car> findByVariant_IdAndStatusAndIsDeletedFalse(String variantId, Car.Status status);

    long countByStatusAndIsDeletedFalse(Car.Status status);

    long countByIsDeletedFalse();

}
