package car_rental.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import car_rental.model.Admin;

@Repository
public interface AdminRepository extends JpaRepository<Admin,String>

{ 
    Optional<Admin> findByEmail(String emails);
    boolean existsByEmail(String email);
    long countByRole(Admin.Role role);

    
}
