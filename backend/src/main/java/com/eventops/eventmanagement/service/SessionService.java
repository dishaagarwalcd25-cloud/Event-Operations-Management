package com.eventops.eventmanagement.service;

import com.eventops.eventmanagement.entity.Event;
import com.eventops.eventmanagement.entity.Session;
import com.eventops.eventmanagement.entity.Speaker;
import com.eventops.eventmanagement.entity.Venue;
import com.eventops.eventmanagement.exception.BusinessRuleException;
import com.eventops.eventmanagement.exception.ResourceNotFoundException;
import com.eventops.eventmanagement.repository.EventRepository;
import com.eventops.eventmanagement.repository.SessionRepository;
import com.eventops.eventmanagement.repository.SpeakerRepository;
import com.eventops.eventmanagement.repository.VenueRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class SessionService {

    private final SessionRepository sessionRepository;
    private final EventRepository eventRepository;
    private final VenueRepository venueRepository;
    private final SpeakerRepository speakerRepository;

    public SessionService(
            SessionRepository sessionRepository,
            EventRepository eventRepository,
            VenueRepository venueRepository,
            SpeakerRepository speakerRepository
    ) {
        this.sessionRepository = sessionRepository;
        this.eventRepository = eventRepository;
        this.venueRepository = venueRepository;
        this.speakerRepository = speakerRepository;
    }

    @Transactional(readOnly = true)
    public List<Session> findAll() {
        return sessionRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Session> findByEventId(Long eventId) {
        return sessionRepository.findByEventId(eventId);
    }

    @Transactional(readOnly = true)
    public Session findById(Long id) {
        return sessionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Session not found with id: " + id));
    }

    public Session create(Session session) {
        Session prepared = new Session();
        validateAndCopy(session, prepared, -1L);
        return sessionRepository.save(prepared);
    }

    public Session update(Long id, Session updated) {
        Session existing = findById(id);
        validateAndCopy(updated, existing, id);
        return sessionRepository.save(existing);
    }

    public void delete(Long id) {
        Session existing = findById(id);
        sessionRepository.delete(existing);
    }

    private void validateAndCopy(Session source, Session target, Long excludeId) {
        Long eventId = source.getEvent() != null ? source.getEvent().getId() : null;
        if (eventId == null) {
            throw new BusinessRuleException("Event id is required.");
        }
        Long venueId = source.getVenue() != null ? source.getVenue().getId() : null;
        if (venueId == null) {
            throw new BusinessRuleException("Venue id is required.");
        }
        Long speakerId = source.getSpeaker() != null ? source.getSpeaker().getId() : null;
        if (speakerId == null) {
            throw new BusinessRuleException("Speaker id is required.");
        }

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + eventId));
        Venue venue = venueRepository.findById(venueId)
                .orElseThrow(() -> new ResourceNotFoundException("Venue not found with id: " + venueId));
        Speaker speaker = speakerRepository.findById(speakerId)
                .orElseThrow(() -> new ResourceNotFoundException("Speaker not found with id: " + speakerId));

        if (source.getStartTime() == null || source.getEndTime() == null) {
            throw new BusinessRuleException("Session start time and end time are required.");
        }
        if (!source.getEndTime().isAfter(source.getStartTime())) {
            throw new BusinessRuleException("Session end time must be after start time.");
        }

        LocalDate sessionStartDate = source.getStartTime().toLocalDate();
        LocalDate sessionEndDate = source.getEndTime().toLocalDate();
        if (sessionStartDate.isBefore(event.getStartDate()) || sessionEndDate.isAfter(event.getEndDate())) {
            throw new BusinessRuleException(
                    "Session must fall within the event dates (" + event.getStartDate()
                            + " to " + event.getEndDate() + ")."
            );
        }

        if (source.getSessionCapacity() != null && venue.getCapacity() != null
                && source.getSessionCapacity() > venue.getCapacity()) {
            throw new BusinessRuleException(
                    "Session capacity (" + source.getSessionCapacity()
                            + ") cannot exceed venue capacity (" + venue.getCapacity() + ")."
            );
        }

        long venueOverlaps = sessionRepository.countVenueOverlaps(
                venue.getId(), source.getStartTime(), source.getEndTime(), excludeId
        );
        if (venueOverlaps > 0) {
            throw new BusinessRuleException("Venue is already booked for an overlapping session during this time.");
        }

        long speakerOverlaps = sessionRepository.countSpeakerOverlaps(
                speaker.getId(), source.getStartTime(), source.getEndTime(), excludeId
        );
        if (speakerOverlaps > 0) {
            throw new BusinessRuleException("Speaker is already scheduled for an overlapping session during this time.");
        }

        target.setTitle(source.getTitle());
        target.setDescription(source.getDescription());
        target.setEvent(event);
        target.setVenue(venue);
        target.setSpeaker(speaker);
        target.setStartTime(source.getStartTime());
        target.setEndTime(source.getEndTime());
        target.setSessionCapacity(source.getSessionCapacity());
    }
}
