package com.eventops.eventmanagement.repository;

import com.eventops.eventmanagement.entity.Session;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SessionRepository extends JpaRepository<Session, Long> {

    List<Session> findByEventId(Long eventId);

    @Query("SELECT COUNT(s) FROM Session s WHERE s.venue.id = :venueId "
         + "AND s.id <> :excludeId AND s.startTime < :endTime AND s.endTime > :startTime")
    long countVenueOverlaps(@Param("venueId") Long venueId,
                            @Param("startTime") LocalDateTime startTime,
                            @Param("endTime") LocalDateTime endTime,
                            @Param("excludeId") Long excludeId);

    @Query("SELECT COUNT(s) FROM Session s WHERE s.speaker.id = :speakerId "
         + "AND s.id <> :excludeId AND s.startTime < :endTime AND s.endTime > :startTime")
    long countSpeakerOverlaps(@Param("speakerId") Long speakerId,
                              @Param("startTime") LocalDateTime startTime,
                              @Param("endTime") LocalDateTime endTime,
                              @Param("excludeId") Long excludeId);
}