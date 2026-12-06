package com.eventops.eventmanagement.repository;

import com.eventops.eventmanagement.entity.Speaker;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SpeakerRepository extends JpaRepository<Speaker, Long> {

    boolean existsByEmail(String email);
}