package car_rental.service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;

import car_rental.dto.request.BookingRequest;
import car_rental.dto.response.BookingResponse;
import car_rental.model.Admin;
import car_rental.model.Booking;
import car_rental.model.Car;
import car_rental.model.Customer;
import car_rental.model.Notification;
import car_rental.model.Return;
import car_rental.repository.AdminRepository;
import car_rental.repository.BookingRepository;
import car_rental.repository.CarRepository;
import car_rental.repository.CustomerRepository;
import car_rental.repository.ReturnRepository;
import car_rental.util.EnumConverter;
import car_rental.util.IdGenerator;
import lombok.RequiredArgsConstructor;


@Service
@RequiredArgsConstructor
public class BookingService {


    private final BookingRepository bookingRepository;
    private final CarRepository carRepository;
    private final CustomerRepository customerRepository;
    private final AdminRepository adminRepository;
    private final ReturnRepository returnRepository;
    private final NotificationService notificationService;
    private final ObjectMapper mapper;

    public BookingResponse createBooking(String customerId, BookingRequest request) {
        long days;
        Integer totalAmount = null;
        Integer carPrice;
        long hours;
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found."));
        Car car = carRepository.findById(request.getCarId()).orElseThrow(() -> new RuntimeException("Car not found."));
        if (car.getStatus() != Car.Status.AVAILABLE) {
            throw new RuntimeException("Car is not available ");
        }
        if (car.getIsDeleted()) {
            throw new RuntimeException("Car not found.");
        }
        if (request.getStartDate().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Start date cannot be in the past.");
        }

        if (request.getEndDate().isBefore(request.getStartDate())
                || request.getEndDate().equals(request.getStartDate())) {
            throw new RuntimeException("End date must be after the start date.");
        }

        Booking.RentalType rentalType = EnumConverter.parseEnum(
                Booking.RentalType.class,
                request.getRentalType(),
                "rental type");
        if (rentalType == Booking.RentalType.DAILY && car.getVariant().getPricePerDay() == null) {
            throw new RuntimeException("This car is not available for daily rental.");
        }

        if (rentalType == Booking.RentalType.HOURLY && car.getVariant().getPricePerHour() == null) {
            throw new RuntimeException("This car is not available for houly rental.");
        }



        boolean hasOverlap = bookingRepository
            .existsOverlappingBooking(
                car.getId(),
                request.getStartDate(),
                request.getEndDate(),
                "NONE"  
            );

        if (hasOverlap) {
            throw new RuntimeException(
                "Car is not available for the selected dates. " +
                "Please choose different dates.");
        }


        if (rentalType == Booking.RentalType.DAILY) {
            hours = ChronoUnit.HOURS.between(
                    request.getStartDate(), request.getEndDate());
            days = (long) Math.ceil(hours / 24.0);
            if (days < 1)
                days = 1;

            totalAmount = car.getVariant().getPricePerDay() * (int) days;

        }
        if (rentalType == Booking.RentalType.HOURLY) {
            long totalMinutes = ChronoUnit.MINUTES.between(
                    request.getStartDate(), request.getEndDate());
            hours = (long) Math.ceil(totalMinutes / 60.0);

            if (hours < 1)
                hours = 1;

            totalAmount = car.getVariant().getPricePerHour() * (int) hours;
        }
        if (totalAmount == null) {
            throw new RuntimeException("Could not calculate total amount.");
        }

        String id = IdGenerator.withDate("BKG", bookingRepository.count());
        Booking booking = Booking.builder().id(id).customer(customer).car(car).rentalType(rentalType)
                .startDate(request.getStartDate()).endDate(request.getEndDate()).totalAmount(totalAmount)
                .status(Booking.Status.PENDING).createdAt(LocalDateTime.now()).build();
        bookingRepository.save(booking);
       List<Admin> admins = adminRepository.findAll();
                admins.forEach(admin ->
                    notificationService.create(
                        admin.getId(),
                        Notification.RecipientType.ADMIN,
                        "New Booking Request ",
                        booking.getCustomer().getFullName() +
                        " booked " +
                        booking.getCar().getVariant()
                            .getBrand().getName() + " " +
                        booking.getCar().getVariant()
                            .getModel().getName() +
                        " — " +
                        booking.getTotalAmount()
                            .toString() + " MMK",
                        Notification.NotificationType.BOOKING_CREATED,
                        booking.getId()
                    ));
        return mapTBookingResponse(booking);

    }

    public List<BookingResponse> getMyBookings(String customerId) {
        return bookingRepository.findByCustomer_Id(customerId).stream().map(this::mapTBookingResponse)
                .collect(Collectors.toList());

    }

    public BookingResponse getMyBookingById(String customerId, String bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found."));
        if (!booking.getCustomer().getId().equals(customerId)) {
            throw new RuntimeException("Access denied.");
        }
        return mapTBookingResponse(booking);
    }

    public BookingResponse cancelBooking(String customerId, String bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found."));
        if (booking.getStatus() != Booking.Status.PENDING) {
            throw new RuntimeException("Booking can not be cancelled.");

        }
        booking.setStatus(Booking.Status.CANCELLED);
        bookingRepository.save(booking);
        List<Admin> admins = adminRepository.findAll();
        admins.forEach(admin ->
                    notificationService.create(
                        admin.getId(),
                        Notification.RecipientType.ADMIN,
                        "Booking Cancelled",
                        booking.getCustomer().getFullName() +
                        " cancelled booking " + booking.getId(),
                        Notification.NotificationType.BOOKING_CANCELLED,
                        booking.getId()
    )
);
        return mapTBookingResponse(booking);
    }

    public List<BookingResponse> getAllBookings(String status, String customerId) {
        List<Booking> bookings;
        if (status != null && customerId != null) {
            bookings = bookingRepository.findByCustomer_IdAndStatus(customerId, Booking.Status.valueOf(status));

        } else if (status != null) {
            bookings = bookingRepository.findByStatus(Booking.Status.valueOf(status));
        } else if (customerId != null) {
            bookings = bookingRepository.findByCustomer_Id(customerId);
        } else {
            bookings = bookingRepository.findAll();
        }
        return bookings.stream().map(this::mapTBookingResponse).collect(Collectors.toList());

    }

    public BookingResponse approveBooking(String adminId, String bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found."));
        if (booking.getStatus() != Booking.Status.PENDING) {
            throw new RuntimeException("Only pending bookings can be approved.");

        }

        boolean hasOverlap = bookingRepository
            .existsOverlappingBooking(
                booking.getCar().getId(),
                booking.getStartDate(),
                booking.getEndDate(),
                booking.getId()  
            );

        if (hasOverlap) {
            throw new RuntimeException(
                "Cannot approve. This car already has " +
                "an approved booking for this time period.");
        }
        Admin admin = adminRepository.findById(adminId).orElseThrow(() -> new RuntimeException("Admin not found."));
        booking.setStatus(Booking.Status.APPROVED);
        booking.setApprovedBy(admin);
        Car car = booking.getCar();
        car.setStatus(Car.Status.RENTED);
        carRepository.save(car);

        bookingRepository.save(booking);
   
        notificationService.create(
            booking.getCustomer().getId(),
            Notification.RecipientType.CUSTOMER,
            "Booking Approved! ",
            "Your " +
            booking.getCar().getVariant().getBrand().getName() + " " +
            booking.getCar().getVariant().getModel().getName() +
            " booking has been approved. " +
            "Please proceed with payment of " +
            booking.getTotalAmount() + " MMK.",
            Notification.NotificationType.BOOKING_APPROVED,
            booking.getId()
        );
        
      
        return mapTBookingResponse(booking);

    }

    public BookingResponse rejectBooking(String bookingId, String adminNote) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found."));
        if (booking.getStatus() != Booking.Status.PENDING) {
            throw new RuntimeException("Only pending bookings can be rejected.");
        }
        booking.setStatus(Booking.Status.REJECTED);
        booking.setAdminNote(adminNote);
        booking.getCar().setStatus(Car.Status.AVAILABLE);
        carRepository.save(booking.getCar());
        bookingRepository.save(booking);
        notificationService.create(
            booking.getCustomer().getId(),
            Notification.RecipientType.CUSTOMER,
            "Booking Rejected ",
            "Your booking has been rejected. " +
            "Reason: " + adminNote,
            Notification.NotificationType.BOOKING_REJECTED,
            booking.getId()
        );
        return mapTBookingResponse(booking);

    }

    private BookingResponse mapTBookingResponse(Booking booking) {
        Optional <Return> returnRecord = returnRepository.findByBooking_Id(booking.getId());
        boolean isReturned = returnRecord.isPresent();
        String returnId = isReturned ? returnRecord.get().getId() : null;
        Integer lateFee = isReturned ? returnRecord.get().getLateFee():0;
        Boolean isLate = isReturned ? returnRecord.get().getIsLate():false;

        return BookingResponse.builder().id(booking.getId()).customerId(booking.getCustomer().getId())
                .customerName(booking.getCustomer().getFullName())
                .carId(booking.getCar().getId()).brandName(booking.getCar().getVariant().getBrand().getName())
                .modelName(booking.getCar().getVariant().getModel().getName())
                .color(booking.getCar().getVariant().getColor())
                .registrationNumber(booking.getCar().getRegistrationNumber()).rentalType(booking.getRentalType().name())
                .startDate(booking.getStartDate()).endDate(booking.getEndDate()).totalAmount(booking.getTotalAmount())
                .status(booking.getStatus().name()).adminNote(booking.getAdminNote())
                .approvedBy(booking.getApprovedBy() != null ? booking.getApprovedBy().getFullName() : null)
                  .isReturned(isReturned).returnId(returnId).lateFee(lateFee).isLate(isLate) .createdAt(booking.getCreatedAt().toString()).build();

    }

}
