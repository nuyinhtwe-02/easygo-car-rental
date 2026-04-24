package car_rental.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import car_rental.model.Booking;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, String> {

    List<Booking> findByCustomer_Id(String customerId);

    List<Booking> findByStatus(Booking.Status status);

    List<Booking> findByCustomer_IdAndStatus(String customerId, Booking.Status status);

    List<Booking> findByCreatedAtBetween(LocalDateTime from, LocalDateTime to);

    long countByStatus(Booking.Status status);

    List<Booking> findTop5ByOrderByCreatedAtDesc();

    long countByCreatedAtBetween(LocalDateTime from, LocalDateTime to);

    long countByCustomer_Id(String customerId);

@Query("SELECT COUNT(b) > 0 FROM Booking b " +
       "WHERE b.car.id = :carId " +
       "AND b.status IN ('PENDING', 'APPROVED') " +
       "AND b.id != :excludeId " +
       "AND b.startDate < :endDate " +
       "AND b.endDate > :startDate")   
        boolean existsOverlappingBooking(
        @Param("carId") String carId,
        @Param("startDate") LocalDateTime startDate,
        @Param("endDate") LocalDateTime endDate,
        @Param("excludeId") String excludeId
    );
}
