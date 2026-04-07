package car_rental.model;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "cars")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Car {
    @Id
    private String id;

    @ManyToOne
    @JoinColumn(name = "variant_id", nullable = false)
    private CarVariant variant;

    @Column(name = "registration_number", nullable = false)
    private String registrationNumber;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Status status = Status.AVAILABLE;
    @Column(name = "created_at")

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum Status {
        AVAILABLE, RENTED, MAINTENANCE
    }

    @Column(name = "is_deleted")
    @Builder.Default
    private Boolean isDeleted = false;

}
