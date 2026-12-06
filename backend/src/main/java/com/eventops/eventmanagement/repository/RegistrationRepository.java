package com.eventops.eventmanagement.repository;

import com.eventops.eventmanagement.entity.Registration;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface RegistrationRepository extends JpaRepository<Registration, Long> {

    boolean existsByTicketCode(String ticketCode);

    @Query("SELECT COUNT(r) FROM Registration r WHERE r.event.id = :eventId AND r.status <> 'CANCELLED'")
    long countActiveByEventId(@Param("eventId") Long eventId);

    List<Registration> findByEventId(Long eventId);
}
