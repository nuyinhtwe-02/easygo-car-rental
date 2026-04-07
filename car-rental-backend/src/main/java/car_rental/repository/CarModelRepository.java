package car_rental.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import car_rental.model.CarModel;

@Repository
public interface CarModelRepository extends JpaRepository<CarModel, String> {

    List<CarModel> findByBrand_IdAndIsDeletedFalse(String brandId);

    boolean existsByNameAndBrand_IdAndIsDeletedFalse(String name, String brandId);

    boolean existsByNameAndBrand_Id(String name, String brandId);

    List<CarModel> findByIsDeletedFalse();

}
