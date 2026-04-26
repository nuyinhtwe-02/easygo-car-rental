// package car_rental.exception;

// import java.time.LocalDateTime;
// import java.util.HashMap;
// import java.util.Map;

// import org.springframework.http.HttpStatus;
// import org.springframework.http.ResponseEntity;
// import org.springframework.validation.FieldError;
// import org.springframework.web.bind.MethodArgumentNotValidException;
// import org.springframework.web.bind.annotation.ExceptionHandler;
// import org.springframework.web.bind.annotation.RestControllerAdvice;

// @RestControllerAdvice
// public class GlobalExceptionHandler {

// 	@ExceptionHandler(RuntimeException.class)
// 	public ResponseEntity<Map<String, Object>> handleRuntimeException(RuntimeException ex) {
// 		Map<String, Object> error = new HashMap<>();
// 		error.put("timestamp", LocalDateTime.now().toString());
// 		error.put("status", HttpStatus.BAD_REQUEST.value());
// 		error.put("error", ex.getMessage());
// 		return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);

// 	}

// 	@ExceptionHandler(Exception.class)
// 	public ResponseEntity<Map<String, Object>> handleException(Exception ex) {

// 		Map<String, Object> error = new HashMap<>();
// 		error.put("timestamp", LocalDateTime.now().toString());
// 		error.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
// 		error.put("error", ex.getMessage());
// 		error.put("cause", ex.getClass().getName());
// 		return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);

// 	}

// 	@ExceptionHandler(MethodArgumentNotValidException.class)
// 	public ResponseEntity<Map<String, Object>> handleValidationException(MethodArgumentNotValidException ex) {
// 		Map<String, String> fieldErrors = new HashMap<>();
// 		ex.getBindingResult().getAllErrors().forEach(error -> {
// 			String fieldName = ((FieldError) error).getField();
// 			String errorMessage = error.getDefaultMessage();
// 			fieldErrors.put(fieldName, errorMessage);
// 		});
// 		Map<String, Object> response = new HashMap<>();
// 		response.put("timestamp", LocalDateTime.now().toString());
// 		response.put("status", HttpStatus.BAD_REQUEST.value());
// 		response.put("errors", fieldErrors);

// 		return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);

// 	}

// }
package car_rental.exception;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, Object>> handleRuntimeException(RuntimeException ex, HttpServletRequest request) {
        String acceptHeader = request.getHeader("Accept");
        if (acceptHeader != null && acceptHeader.contains("text/event-stream")) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
        Map<String, Object> error = new HashMap<>();
        error.put("timestamp", LocalDateTime.now().toString());
        error.put("status", HttpStatus.BAD_REQUEST.value());
        error.put("error", ex.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleException(Exception ex, HttpServletRequest request) {
        String acceptHeader = request.getHeader("Accept");
        if (acceptHeader != null && acceptHeader.contains("text/event-stream")) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
        Map<String, Object> error = new HashMap<>();
        error.put("timestamp", LocalDateTime.now().toString());
        error.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
        error.put("error", ex.getMessage());
        error.put("cause", ex.getClass().getName());
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationException(MethodArgumentNotValidException ex) {
        Map<String, String> fieldErrors = new HashMap<>();
        ex.getBindingResult().getAllErrors().forEach(error -> {
            String fieldName = ((FieldError) error).getField();
            String errorMessage = error.getDefaultMessage();
            fieldErrors.put(fieldName, errorMessage);
        });
        Map<String, Object> response = new HashMap<>();
        response.put("timestamp", LocalDateTime.now().toString());
        response.put("status", HttpStatus.BAD_REQUEST.value());
        response.put("errors", fieldErrors);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }
}