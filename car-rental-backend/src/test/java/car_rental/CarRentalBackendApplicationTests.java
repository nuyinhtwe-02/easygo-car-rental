package car_rental;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootTest
class CarRentalBackendApplicationTests {

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Test
	void generatePassword() {
		String raw = "Admin@1234";
		String hashed = passwordEncoder.encode(raw);
		System.out.println("Hashed password: " + hashed);
	}

}
