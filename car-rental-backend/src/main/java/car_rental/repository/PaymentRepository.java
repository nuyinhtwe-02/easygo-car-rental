package car_rental.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import car_rental.model.Payment;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, String> {

    Optinal<Payment> findByBooking_Id(String bookindId);

    List<Payment> findByStatus(Payment.Status status);

    List<Payment> findByPaymentType(Payment.PaymentType paymentType);

    List<Payment> findByPaymentDateBetween(LocalDateTime from, LocalDateTime to);

    Optional<Payment> findByBooking_IdAndPaymentType(String bookingId, Payment.PaymentType paymentType);

    List<Payment> findByBooking_Customer_Id(String customerId);

    boolean existsByBooking_Id(String bookingId);

    long countByStatus(Payment.Status status);

    List<Payment> findTop5ByOrderByPaymentDateDesc();
    
    

}
