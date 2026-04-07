package car_rental.dto.helper;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TempCustomerData {
    private String fullName;
    private String email;
    private String password;
    private String phone;
    private String address;
    private String licenseFrontImage;
    private String licenseBackImage;
}