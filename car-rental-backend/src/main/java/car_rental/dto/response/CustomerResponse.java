package car_rental.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerResponse {

    private String id;
    private String fullName;
    private String email;
    private String phone;
    private String address;
    private String profileImage;
    private String licenseFrontImage;
    private String licenseBackImage;
    private Boolean isActive;
    private String createdAt;
    private Boolean isVerified;

}
