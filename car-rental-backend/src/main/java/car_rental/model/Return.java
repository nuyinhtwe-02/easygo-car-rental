package car_rental.model;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "returns")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Return {

    @Id
    private String id;

    @ManyToOne
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;

    @Column(name = "expected_return", nullable = false)
    private LocalDateTime expectedReturn;

    @Column(name = "actual_return", nullable = false)
    private LocalDateTime actualReturn;

    @Column(name = "is_late")
    @Builder.Default
    private Boolean isLate = false;

    @Column(name = "late_days")
    @Builder.Default
    private Integer lateDays = 0;

    @Column(name = "late_hours")
    @Builder.Default
    private Integer lateHours = 0;

    @Column(name = "late_fee")
    @Builder.Default
    private Integer lateFee = 0;

    @Column(name = "condition_note")
    private String conditionNote;

    @Column(name = "created_at")
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

}
