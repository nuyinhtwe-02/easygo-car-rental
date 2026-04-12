package car_rental.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import car_rental.dto.response.CustomerManagementResponse;
import car_rental.model.Booking;
import car_rental.model.Customer;
import car_rental.model.Payment;
import car_rental.model.Payment.PaymentMethod;
import car_rental.repository.BookingRepository;
import car_rental.repository.CustomerRepository;
import car_rental.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CustomerManagementService {

        private final CustomerRepository customerRepository;
        private final BookingRepository bookingRepository;
        private final PaymentRepository paymentRepository;

        public List<CustomerManagementResponse> getAllCustomers() {
                List<Customer> customers = customerRepository.findAll();
                List<CustomerManagementResponse> customerRes = customers.stream()
                                .map(this::maptoCustomerManagementResponse).collect(Collectors.toList());
                return customerRes;

        }

        public CustomerManagementResponse getCustomerById(String customerId) {

                Customer customer = customerRepository.findById(customerId)
                                .orElseThrow(() -> new RuntimeException(
                                                "Customer not found"));

                return maptoCustomerManagementResponse(customer);
        }

        public CustomerManagementResponse toggleActive(String customerId) {
                Customer customer = customerRepository.findById(customerId)
                                .orElseThrow(() -> new RuntimeException("Customer not found."));

                customer.setIsActive(!customer.getIsActive());
                customerRepository.save(customer);
                return maptoCustomerManagementResponse(customer);

        }

        private CustomerManagementResponse maptoCustomerManagementResponse(Customer customer) {
                Integer totalBookings = (int) bookingRepository.countByCustomer_Id(customer.getId());
                Integer totalSpents = (int) paymentRepository.findByBooking_Customer_Id(customer.getId()).stream()
                                .filter(p -> p.getStatus() == Payment.Status.PAID).mapToInt(Payment::getAmount).sum();
                return CustomerManagementResponse.builder()
                                .id(customer.getId())
                                .fullName(customer.getFullName())
                                .email(customer.getEmail())
                                .phone(customer.getPhone())
                                .address(customer.getAddress())
                                .profileImage(customer.getProfileImage())
                                .licenseFrontImage(customer.getLicenseFrontImage())
                                .licenseBackImage(customer.getLicenseBackImage())
                                .isActive(customer.getIsActive())
                                .isVerified(customer.getIsVerified())
                                .totalBookings(totalBookings)
                                .totalSpent(totalSpents)
                                .createdAt(customer.getCreatedAt())
                                .build();

        }

}
