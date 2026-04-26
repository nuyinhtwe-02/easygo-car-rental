package car_rental.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

	private String token;

	private String id;

	private String fullName;

	private String email;

	private String role;

	private Boolean isFirstLogin;

	private String profileImage;
	 private String licenseFrontImage; 
    private String licenseBackImage;   
    private String phone;              
    private String address;           
    private Boolean isActive;         
    private Boolean isVerified; 

}
