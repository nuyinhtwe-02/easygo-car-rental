package car_rental.repository;

import car_rental.model.Return;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReturnRepository extends JpaRepository<Return, String> {

    Optional<Return> findByBooking_Id(String bookingId);

    List<Return> findByIsLate(Boolean isLate);

    List<Return> findByActualReturnBetween(
            java.time.LocalDateTime from,
            java.time.LocalDateTime to);

    boolean existsByBooking_Id(String bookingId);

    List<Return> findByBooking_Customer_Id(String customerId);

}
