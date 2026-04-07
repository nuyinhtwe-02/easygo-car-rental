package car_rental.model;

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
@Table(name = "customer_security_questions")
@Data
@NoArgsConstructor 
@AllArgsConstructor 
@Builder
public class CustomerSecurityQuestion {

    @Id
    @Column(name = "id")
    private String id;                

    @ManyToOne
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Column(nullable = false)
    private String question;

    @Column(nullable = false)
    private String answer;
}