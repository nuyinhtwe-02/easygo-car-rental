package car_rental.dto.response;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerManagementResponse {

    private String id;
    private String fullName;
    private String email;
    private String phone;
    private String address;
    private String profileImage;
    private String licenseFrontImage;
    private String licenseBackImage;
    private Boolean isActive;
    private Boolean isVerified;
    private Integer totalBookings;
    private Integer totalSpent;
    private LocalDateTime createdAt;

}
