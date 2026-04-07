package car_rental.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SecurityQuestionRequest {
    @NotBlank(message = "Question is required")
    private String question;
    @NotBlank(message = "Question is required")
    private String answer;

}
