package car_rental.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import car_rental.model.Payment;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, String> {

    Optinal<Payment> findByBooking_Id(String bookindId);

    List<Payment> findByStatus(Payment.Status status);

    List<Payment> findByPaymentType(Payment.PaymentType paymentType);

    List<Payment> findByPaymentDateBetween(LocalDateTime from, LocalDateTime to);

    List<Payment> findByBooking_IdAndPaymentType(String bookingid, Payment.PaymentType paymentType);
}
