package car_rental.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import car_rental.dto.request.PaymentRequest;
import car_rental.dto.request.ReturnRequest;
import car_rental.dto.response.PaymentResponse;
import car_rental.dto.response.ReturnResponse;
import car_rental.model.Booking;
import car_rental.model.Car;
import car_rental.model.CarVariant;
import car_rental.model.Payment;
import car_rental.model.Return;
import car_rental.repository.BookingRepository;
import car_rental.repository.CarRepository;
import car_rental.repository.PaymentRepository;
import car_rental.repository.ReturnRepository;
import car_rental.util.IdGenerator;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ReturnService {
    private final ReturnRepository returnRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final CarRepository carRepository;
    private final PaymentService paymentService;

    public ReturnResponse submitReturn(String customerId, ReturnRequest request) {

        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new RuntimeException("Booking not found."));

        if (!booking.getCustomer().getId().equals(customerId)) {
            throw new RuntimeException("Access denied.");
        }

        if (booking.getStatus() != Booking.Status.COMPLETED) {
            throw new RuntimeException("Payment must be verified before returning car.");
        }
        if (returnRepository.existsByBooking_Id(booking.getId())) {
            throw new RuntimeException("Return already submitted for this booking.");
        }

        LocalDateTime expectedReturn = booking.getEndDate();
        LocalDateTime actualReturn = request.getActualReturn();
        boolean isLate = actualReturn.isAfter(expectedReturn);
        int lateHours = 0;
        int lateDays = 0;
        Integer lateFee = 0;
        if (isLate) {
            long totalLateMinutes = ChronoUnit.MINUTES.between(
                    expectedReturn, actualReturn);
            long totalLateHours = (long) Math.ceil(
                    totalLateMinutes / 60.0);
            lateHours = (int) totalLateHours;
            if (lateHours < 24) {
                Integer pricePerHour = booking.getCar().getVariant().getPricePerHour();
                if (pricePerHour == null) {
                    lateDays = 1;
                    lateFee = new BigDecimal(booking.getCar().getVariant().getPricePerDay())
                            .multiply(booking.getCar().getVariant().getPenaltyRate()).setScale(0, RoundingMode.HALF_UP)
                            .intValue();

                } else {
                    lateFee = new BigDecimal(booking.getCar().getVariant().getPricePerHour())
                            .multiply(BigDecimal.valueOf(totalLateHours))
                            .multiply(booking.getCar().getVariant().getPenaltyRate()).setScale(0, RoundingMode.HALF_UP)
                            .intValue();
                }
            } else {
                lateDays = (int) Math.ceil(totalLateHours / 24.0);
                lateFee = new BigDecimal(booking.getCar().getVariant().getPricePerDay())
                        .multiply(BigDecimal.valueOf(lateDays))
                        .multiply(booking.getCar().getVariant().getPenaltyRate())
                        .setScale(0, RoundingMode.HALF_UP).intValue();
            }

        }

        String id = IdGenerator.withDate("RET", returnRepository.count());
        Return returnRecord = Return.builder().id(id).booking(booking).expectedReturn(expectedReturn)
                .actualReturn(actualReturn).isLate(isLate).lateDays(lateDays).lateHours(lateHours).lateFee(lateFee)
                .conditionNote(request.getConditionNote()).createdAt(LocalDateTime.now()).build();

        booking.getCar().setStatus(Car.Status.AVAILABLE);
        carRepository.save(booking.getCar());

        if (lateFee > 0) {

            String lateFeePaymentId = IdGenerator.withDate("PAY", paymentRepository.count());
            Payment lateFeePayment = Payment.builder().id(lateFeePaymentId).booking(booking).amount(lateFee)
                    .paymentType(Payment.PaymentType.LATE_FEE).status(Payment.Status.PENDING)
                    .paymentDate(LocalDateTime.now()).build();
            paymentRepository.save(lateFeePayment);
        }
        returnRepository.save(returnRecord);
        return mapToResponse(returnRecord);

    }

    public List<ReturnResponse> getMyReturns(String customerId) {
        List<Return> returns = returnRepository.findByBooking_Customer_Id(customerId);
        return returns.stream().map(this::mapToResponse).collect(Collectors.toList());

    }

    public List<ReturnResponse> getAllReturns() {
        return returnRepository.findAll().stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public ReturnResponse getReturnById(String returnId) {
        Return returnRecord = returnRepository.findById(returnId)
                .orElseThrow(() -> new RuntimeException("Return not found."));
        return mapToResponse(returnRecord);
    }

    private ReturnResponse mapToResponse(Return carReturn) {

        Booking booking = carReturn.getBooking();
        Car car = booking.getCar();
        CarVariant variant = car.getVariant();

        String carInfo = variant.getBrand().getName() + " "
                + variant.getModel().getName() + " "
                + variant.getColor();

        return ReturnResponse.builder()
                .id(carReturn.getId())
                .bookingId(booking.getId())
                .customerName(booking.getCustomer().getFullName())
                .carInfo(carInfo)
                .registrationNumber(car.getRegistrationNumber())
                .expectedReturn(
                        carReturn.getExpectedReturn())
                .actualReturn(
                        carReturn.getActualReturn())
                .isLate(carReturn.getIsLate())
                .lateHours(carReturn.getLateHours())
                .lateDays(carReturn.getLateDays())
                .lateFee(carReturn.getLateFee())
                .conditionNote(carReturn.getConditionNote())
                .createdAt(carReturn.getCreatedAt())
                .build();
    }
public ReturnResponse createReturn(
        String bookingId,
        ReturnRequest request) {

    Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new RuntimeException(
                    "Booking not found"));

 
    if (booking.getStatus() != Booking.Status.COMPLETED) {
        throw new RuntimeException(
            "Booking payment must be verified " +
            "before recording return");
    }

    if (returnRepository.existsByBooking_Id(bookingId)) {
        throw new RuntimeException(
            "Return already recorded for this booking");
    }

    LocalDateTime expectedReturn = booking.getEndDate();
    LocalDateTime actualReturn   = request.getActualReturn();

    if (actualReturn.isAfter(LocalDateTime.now())) {
        throw new RuntimeException(
            "Actual return date cannot be in the future");
    }

    boolean    isLate   = actualReturn.isAfter(expectedReturn);
    int        lateHours = 0;
    int        lateDays  = 0;
    Integer    lateFee   = 0;

    if (isLate) {

        long totalLateMinutes = ChronoUnit.MINUTES.between(
                expectedReturn, actualReturn);
        long totalLateHours = (long) Math.ceil(
                totalLateMinutes / 60.0);

        lateHours = (int) totalLateHours;

        CarVariant variant = booking.getCar().getVariant();

        if (totalLateHours < 24) {
            if (variant.getPricePerHour() != null) {
                lateFee = variant.getPricePerHour()
                        * (int) totalLateHours;
            } else {
                lateDays = 1;
                lateFee = new BigDecimal(
                        variant.getPricePerDay())
                        .multiply(variant.getPenaltyRate())
                        .setScale(0, RoundingMode.HALF_UP)
                        .intValue();
            }
        } else {
            lateDays = (int) Math.ceil(
                    totalLateHours / 24.0);
            lateFee = new BigDecimal(
                    variant.getPricePerDay())
                    .multiply(BigDecimal.valueOf(lateDays))
                    .multiply(variant.getPenaltyRate())
                    .setScale(0, RoundingMode.HALF_UP)
                    .intValue();
        }
    }

    String returnId = IdGenerator.withDate(
            "RET", returnRepository.count());

    Return returnRecord = Return.builder()
            .id(returnId)
            .booking(booking)
            .expectedReturn(expectedReturn)
            .actualReturn(actualReturn)
            .isLate(isLate)
            .lateHours(lateHours)
            .lateDays(lateDays)
            .lateFee(lateFee)
            .conditionNote(request.getConditionNote())
            .createdAt(LocalDateTime.now())
            .build();

    returnRepository.save(returnRecord);

    Car car = booking.getCar();
    car.setStatus(Car.Status.AVAILABLE);
    carRepository.save(car);

    if (lateFee > 0) {
        String lateFeePaymentId = IdGenerator.withDate(
                "PAY", paymentRepository.count());

        Payment lateFeePayment = Payment.builder()
                .id(lateFeePaymentId)
                .booking(booking)
                .amount(lateFee)
                .paymentType(Payment.PaymentType.LATE_FEE)
                .status(Payment.Status.PENDING)
                .paymentMethod(null) // set when admin verifies
                .paymentDate(LocalDateTime.now())
                .build();

        paymentRepository.save(lateFeePayment);
    }

    return mapToResponse(returnRecord);
}
}
