package car_rental.controller;

import car_rental.repository.ReturnRepository;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import car_rental.dto.request.CustomerRegisterRequest;
import car_rental.model.Customer;
import car_rental.repository.CustomerRepository;
import car_rental.service.FileStorageService;
import lombok.RequiredArgsConstructor;

import java.nio.file.Path;

import org.springframework.security.core.Authentication;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping("/api/files")
@RequiredArgsConstructor
public class FileController {

    private final FileStorageService fileStorageService;
    private final CustomerRepository customerRepository;

    @GetMapping("/payments/{filename}")
    @PreAuthorize("hasAnyRole('ADMIN','SUPER_ADMIN')")
    public ResponseEntity<Resource> getPaymentScreenshot(@PathVariable String filename) throws Exception {

        Path filePath = fileStorageService.loadFile("payments", filename);
        Resource resource = new UrlResource(filePath.toUri());
        if (!resource.exists()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok().contentType(MediaType.IMAGE_JPEG).body(resource);

    }

    @GetMapping("/licenses/{filename}")
    public ResponseEntity<Resource> getLicense(@PathVariable String fileName, Authentication authentication)
            throws Exception {

        String role = authentication.getAuthorities() // return collection of roles
                .iterator() // creates a way to loop
                .next() // get first item in collection
                .getAuthority(); // converts to string

        String email = authentication.getName();
        if (role.equals("ROLE_CUSTOMER")) {
            Customer customer = customerRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Customer not found"));

            if (!fileName.startsWith(customer.getId())) {
                return ResponseEntity.status(403).build();
            }

        }

        Path filePath = fileStorageService.loadFile("licenses", fileName);
        Resource resource = new UrlResource(filePath.toUri());
        if (!resource.exists()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok().contentType(MediaType.IMAGE_JPEG).body(resource);
    }

    @GetMapping("/profiles/{filename}")
    public ResponseEntity<Resource> getProfile(@PathVariable String fileName, Authentication authentication)
            throws Exception {

        String role = authentication.getAuthorities().iterator().next().getAuthority();
        String email = authentication.getName();
        if (role.equals("ROLE_CUSTOMER")) {

            Customer customer = customerRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Customer not found"));

            if (!fileName.startsWith(customer.getId())) {
                return ResponseEntity.status(403).build();
            }
        }
        Path filePath = fileStorageService.loadFile("profiles", fileName);
        Resource resource = new UrlResource(filePath.toUri());
        if (!resource.exists()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok().contentType(MediaType.IMAGE_JPEG).body(resource);
    }

}
