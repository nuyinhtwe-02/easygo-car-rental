package car_rental.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminResponse {
    private String id;
    private String fullName;
    private String email;
    private String phone;
    private String role;
    private Boolean isFirstLogin;
    private Boolean isActive;
    private String createdAt;
    private String profileImage;

}
