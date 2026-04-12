package car_rental.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import car_rental.dto.response.BookingResponse;
import car_rental.dto.response.DashboardStatsResponse;
import car_rental.dto.response.PaymentResponse;
import car_rental.dto.response.RecentBookingResponse;
import car_rental.dto.response.RecentPaymentResponse;
import car_rental.model.Booking;
import car_rental.model.Car;
import car_rental.model.Payment;
import car_rental.repository.BookingRepository;
import car_rental.repository.CarRepository;
import car_rental.repository.CustomerRepository;
import car_rental.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final CarRepository carRepository;
    private final CustomerRepository customerRepository;

    public DashboardStatsResponse getstats() {
        Integer totalBookings = (int) bookingRepository.count();

        List<Payment> payments = paymentRepository.findByStatus(Payment.Status.PAID);
        Integer totalRevenue = payments.stream().mapToInt(Payment::getAmount).sum();

        Integer availableCars = (int) carRepository.countByStatusAndIsDeletedFalse(Car.Status.AVAILABLE);

        Integer rentedCars = (int) carRepository.countByStatusAndIsDeletedFalse(Car.Status.RENTED);
        Integer maintenanceCars = (int) carRepository.countByStatusAndIsDeletedFalse(Car.Status.MAINTENANCE);
        Integer pendingBookings = (int) bookingRepository.countByStatus(Booking.Status.PENDING);
        Integer pendingPayments = (int) paymentRepository.countByStatus(Payment.Status.PENDING);
        Integer totalCustomers = (int) customerRepository.countByIsVerifiedTrue();
        Integer totalCars = (int) carRepository.countByIsDeletedFalse();
        DashboardStatsResponse stats = DashboardStatsResponse.builder().totalBookings(totalBookings)
                .totalRevenue(totalRevenue).availableCars(availableCars).rentedCars(rentedCars)
                .maintenanceCars(maintenanceCars).pendingBookings(pendingBookings).pendingPayments(pendingPayments)
                .totalCustomers(totalCustomers).totalCars(totalCars).build();
        return stats;

    }

    public List<RecentBookingResponse> getRecentBookings() {
        List<Booking> bookings = bookingRepository.findTop5ByOrderByCreatedAtDesc();
        return bookings.stream().map(this::mapToRecentBookingResponse).collect(Collectors.toList());

    }

    public List<RecentPaymentResponse> getRecentPayments() {
        List<Payment> payments = paymentRepository.findTop5ByOrderByPaymentDateDesc();
        List<RecentPaymentResponse> recentPayments = payments.stream().map(this::mapToRecentPaymentResponse)
                .collect(Collectors.toList());

        return recentPayments;
    }

    private RecentPaymentResponse mapToRecentPaymentResponse(Payment payment) {

        return RecentPaymentResponse.builder().id(payment.getId())
                .customerName(payment.getBooking().getCustomer().getFullName())
                .carInfo(payment.getBooking().getCar().getVariant().getBrand().getName() + " "
                        + payment.getBooking().getCar().getVariant().getBrand().getName())
                .amount(payment.getAmount())
                .paymentMethod(payment.getPaymentMethod() != null ? payment.getPaymentMethod().name() : null)
                .paymentType(payment.getPaymentType() != null ? payment.getPaymentType().name() : null)
                .status(payment.getStatus().name())
                .paymentDate(payment.getPaymentDate()).build();

    }

    private RecentBookingResponse mapToRecentBookingResponse(Booking booking) {
        return RecentBookingResponse.builder().id(booking.getId()).customerName(booking.getCustomer().getFullName())
                .carInfo(booking.getCar().getVariant().getBrand().getName() + " "
                        + booking.getCar().getVariant().getModel().getId())
                .totalAmount(booking.getTotalAmount()).status(booking.getStatus().name())
                .createdAt(booking.getCreatedAt()).build();
    }

}
