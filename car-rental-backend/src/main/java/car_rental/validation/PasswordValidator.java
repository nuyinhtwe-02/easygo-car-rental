package car_rental.validation;

import java.util.regex.Pattern;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class PasswordValidator implements ConstraintValidator<ValidPassword, String> {
    private static final Pattern PASSWORD_PATTERN = Pattern.compile(
            "^(?=.*[A-Za-z])" // at least one letter
                    + "(?=.*\\d)" // at least one number
                    + "(?=.*[@$!%*#?&])" // at least one special character
                    + ".{8,}$" // minimum 8 characters
    );

    @Override
    public boolean isValid(String password,
            ConstraintValidatorContext context) {
        if (password == null)
            return false;
        return PASSWORD_PATTERN.matcher(password).matches();
    }
}
