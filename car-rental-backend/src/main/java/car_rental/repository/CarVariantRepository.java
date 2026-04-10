package car_rental.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import car_rental.model.CarVariant;
import java.util.List;
import java.util.Optional;

@Repository
public interface CarVariantRepository extends JpaRepository<CarVariant, String> {

    List<CarVariant> findByCategory_Id(String categoryId);

    List<CarVariant> findByBrand_Id(String brandId);

    List<CarVariant> findByTransmission(CarVariant.Transmission transmission);

    List<CarVariant> findByFuelType(CarVariant.FuelType fuelType);

    List<CarVariant> findByIsDeletedFalse();

    List<CarVariant> findByCategory_IdAndIsDeletedFalse(String categoryId);

    List<CarVariant> findByBrand_IdAndIsDeletedFalse(String brandId);

    Optional<CarVariant> findByIdAndIsDeletedFalse(String id);
}
