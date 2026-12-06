package com.eventops.eventmanagement.repository;

import com.eventops.eventmanagement.entity.Venue;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VenueRepository extends JpaRepository<Venue, Long> {

    boolean existsByVenueCode(String venueCode);

    boolean existsByName(String name);
}