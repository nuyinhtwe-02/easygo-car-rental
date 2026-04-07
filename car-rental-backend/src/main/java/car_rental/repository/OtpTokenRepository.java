package car_rental.repository;

import car_rental.model.OtpToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;
import java.util.Optional;

@Repository
public interface OtpTokenRepository
        extends JpaRepository<OtpToken, Integer> {

    Optional<OtpToken> findByEmailAndOtpAndIsUsedFalse(
            String email, String otp);

    @Transactional
    void deleteByEmail(String email);
}