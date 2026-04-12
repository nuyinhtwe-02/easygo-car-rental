package car_rental.service;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import car_rental.dto.request.PaymentRequest;
import car_rental.dto.response.PaymentResponse;
import car_rental.model.Admin;
import car_rental.model.Booking;
import car_rental.model.Car;
import car_rental.model.Payment;
import car_rental.model.Payment.PaymentMethod;
import car_rental.repository.AdminRepository;
import car_rental.repository.BookingRepository;
import car_rental.repository.CarRepository;
import car_rental.repository.PaymentRepository;
import car_rental.util.EnumConverter;
import car_rental.util.IdGenerator;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final AdminRepository adminRepository;
    private final FileStorageService fileStorageService;
    private final CarRepository carRepository;

    public PaymentResponse submitPayment(String customerId, PaymentRequest request, MultipartFile screenshot)
            throws IOException {

        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new RuntimeException("Booking not found."));
        if (!booking.getCustomer().getId().equals(customerId)) {
            throw new RuntimeException("Access denied.");
        }

        if (booking.getStatus() != Booking.Status.APPROVED) {
            throw new RuntimeException("Booking must be approved before payment.");

        }

        if (paymentRepository.existsByBooking_Id(request.getBookingId())) {
            throw new RuntimeException("Payment already submitted for this booking.");
        }
        Payment.PaymentMethod paymentMethod = EnumConverter.parseEnum(Payment.PaymentMethod.class,
                request.getPaymentMethod(), "payment method.");
        if ((paymentMethod == Payment.PaymentMethod.KBZPAY
                || paymentMethod == Payment.PaymentMethod.AYAPAY)) {

            if (request.getReferenceNo() == null || request.getReferenceNo().isBlank()) {
                throw new IllegalArgumentException("Reference number required for KBZPay/AYAPay");

            }

            if (screenshot == null) {
                throw new IllegalArgumentException("Payment screenshot required for KBZPay/AYAPay");
            }

        }
        String paymentId = IdGenerator.withDate("PAY", paymentRepository.count());
        String screenshotPath = null;
        if (screenshot != null && !screenshot.isEmpty()) {
            screenshotPath = fileStorageService.saveFileWithId(screenshot, "payments", paymentId);

        }

        Payment payment = Payment.builder().id(paymentId).booking(booking).amount(booking.getTotalAmount())
                .paymentMethod(paymentMethod)
                .paymentType(Payment.PaymentType.BOOKING)
                .referenceNo(request.getReferenceNo()).status(Payment.Status.PENDING).verifiedBy(null)
                .paymentDate(LocalDateTime.now()).paymentScreenshot(screenshotPath).build();
        paymentRepository.save(payment);
        return maptToPaymentResponse(payment);

    }

    private PaymentResponse maptToPaymentResponse(Payment payment) {
        return PaymentResponse.builder().id(payment.getId()).bookingId(payment.getBooking().getId())
                .customerName(payment.getBooking().getCustomer().getFullName())
                .carInfo(payment.getBooking().getCar().getVariant().getBrand().getName() + ","
                        + payment.getBooking().getCar().getVariant().getModel().getName() + "'"
                        + payment.getBooking().getCar().getVariant().getColor())
                .amount(payment.getAmount())
                .paymentMethod(payment.getPaymentMethod() != null ? payment.getPaymentMethod().name() : null)
                .referenceNo(payment.getReferenceNo()).paymentScreenshot(payment.getPaymentScreenshot())
                .paymentType(payment.getPaymentType().name()).status(payment.getStatus().name())
                .verifiedBy(payment.getVerifiedBy() != null ? payment.getVerifiedBy().getFullName() : null)
                .paymentDate(payment.getPaymentDate()).build();
    }

    public List<PaymentResponse> getMyPayments(String customerId) {
        return paymentRepository.findByBooking_Customer_Id(customerId).stream().map(this::maptToPaymentResponse)
                .collect(Collectors.toList());
    }

    public PaymentResponse getMyPaymentId(String customerId, String paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new RuntimeException("Payment not found."));
        if (!payment.getBooking().getCustomer().getId().equals(customerId)) {
            throw new RuntimeException("Access denied.");
        }

        return maptToPaymentResponse(payment);
    }

    public List<PaymentResponse> getAllPayments(String status) {
        List<Payment> payments;
        if (status == null) {
            payments = paymentRepository.findAll();

        } else {
            payments = paymentRepository.findByStatus(Payment.Status.valueOf(status));

        }
        return payments.stream().map(this::maptToPaymentResponse).collect(Collectors.toList());
    }

    public PaymentResponse getPaymentId(String paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new RuntimeException("Payment not found."));

        return maptToPaymentResponse(payment);
    }

    public PaymentResponse verifyPayment(String adminId, String paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new RuntimeException("Payment not found."));

        if (payment.getStatus() != Payment.Status.PENDING) {
            throw new RuntimeException("Payment already processed.");
        }

        Admin admin = adminRepository.findById(adminId).orElseThrow(() -> new RuntimeException("Admin not found."));
        payment.setStatus(Payment.Status.PAID);
        payment.setVerifiedBy(admin);
        payment.getBooking().setStatus(Booking.Status.COMPLETED);
        bookingRepository.save(payment.getBooking());
        paymentRepository.save(payment);
        return maptToPaymentResponse(payment);

    }

    public PaymentResponse rejectPayment(String paymentId) {
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new RuntimeException("Payment not found."));

        if (payment.getStatus() != Payment.Status.PENDING) {
            throw new RuntimeException("Payment already processed.");
        }

        payment.setStatus(Payment.Status.FAILED);
        payment.getBooking().getCar().setStatus(Car.Status.AVAILABLE);
        carRepository.save(payment.getBooking().getCar());
        paymentRepository.save(payment);

        return maptToPaymentResponse(payment);
    }

}