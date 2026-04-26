package car_rental.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import car_rental.model.Notification;
import java.util.List;


@Repository
public interface NotificationRepository extends JpaRepository<Notification,String> {


     List<Notification> findByRecipientIdOrderByCreatedAtDesc(String recipientId);

     long countByRecipientIdAndIsReadFalse(String recipentId);

     List<Notification> findByRecipientIdAndIsReadFalse(String recipientId);
     List<Notification> findByRecipientIdAndIsReadFalseOrderByCreatedAtDesc(String recipientId);
     // Make sure this query exists


   }
