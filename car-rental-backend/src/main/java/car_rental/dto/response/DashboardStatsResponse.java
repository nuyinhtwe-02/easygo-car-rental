package car_rental.dto.response;

import java.net.Inet4Address;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStatsResponse {

    private Integer totalBookings;
    private Integer totalRevenue;
    private Integer availableCars;
    private Integer rentedCars;
    private Integer maintenanceCars;
    private Integer pendingBookings;
    private Integer pendingPayments;
    private Integer totalCustomers;
    private Integer totalCars;

}
