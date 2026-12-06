package com.eventops.eventmanagement.service;

import com.eventops.eventmanagement.entity.Venue;
import com.eventops.eventmanagement.exception.BusinessRuleException;
import com.eventops.eventmanagement.exception.ResourceNotFoundException;
import com.eventops.eventmanagement.repository.SessionRepository;
import com.eventops.eventmanagement.repository.VenueRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class VenueService {

    private final VenueRepository venueRepository;
    private final SessionRepository sessionRepository;

    public VenueService(VenueRepository venueRepository, SessionRepository sessionRepository) {
        this.venueRepository = venueRepository;
        this.sessionRepository = sessionRepository;
    }

    @Transactional(readOnly = true)
    public List<Venue> findAll() {
        return venueRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Venue findById(Long id) {
        return venueRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found with id: " + id));
    }

    public Venue create(Venue venue) {
        if (venueRepository.existsByVenueCode(venue.getVenueCode())) {
            throw new BusinessRuleException("Venue code already exists: " + venue.getVenueCode());
        }
        if (venueRepository.existsByName(venue.getName())) {
            throw new BusinessRuleException("Venue name already exists: " + venue.getName());
        }
        venue.setId(null);
        return venueRepository.save(venue);
    }

    public Venue update(Long id, Venue updated) {
        Venue existing = findById(id);

        if (updated.getVenueCode() != null && !updated.getVenueCode().equals(existing.getVenueCode())
                && venueRepository.existsByVenueCode(updated.getVenueCode())) {
            throw new BusinessRuleException("Venue code already exists: " + updated.getVenueCode());
        }
        if (updated.getName() != null && !updated.getName().equals(existing.getName())
                && venueRepository.existsByName(updated.getName())) {
            throw new BusinessRuleException("Venue name already exists: " + updated.getName());
        }

        existing.setVenueCode(updated.getVenueCode());
        existing.setName(updated.getName());
        existing.setLocation(updated.getLocation());
        existing.setAddress(updated.getAddress());
        existing.setCity(updated.getCity());
        existing.setCapacity(updated.getCapacity());
        existing.setFacilities(updated.getFacilities());
        if (updated.getStatus() != null) {
            existing.setStatus(updated.getStatus());
        }

        return venueRepository.save(existing);
    }

    public void delete(Long id) {
        Venue existing = findById(id);
        boolean usedBySession = sessionRepository.findAll().stream()
                .anyMatch(session -> session.getVenue() != null && id.equals(session.getVenue().getId()));
        if (usedBySession) {
            throw new BusinessRuleException(
                    "Cannot delete venue because it is used by existing sessions. Consider setting its status to MAINTENANCE instead."
            );
        }
        venueRepository.delete(existing);
    }
}
