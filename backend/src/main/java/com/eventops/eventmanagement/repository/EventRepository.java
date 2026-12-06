package com.eventops.eventmanagement.repository;

import com.eventops.eventmanagement.entity.Event;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventRepository extends JpaRepository<Event, Long> {

    boolean existsByEventCode(String eventCode);
}