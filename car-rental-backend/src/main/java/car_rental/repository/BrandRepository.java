package car_rental.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import car_rental.model.Brand;

@Repository
public interface BrandRepository extends JpaRepository<Brand, String> {

  boolean existsByName(String name);

  List<Brand> findByIsDeletedFalse();

  boolean existsByNameAndIsDeletedFalse(String name);

}
