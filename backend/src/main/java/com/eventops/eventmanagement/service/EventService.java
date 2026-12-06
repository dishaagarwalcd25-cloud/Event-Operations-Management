package com.eventops.eventmanagement.service;

import com.eventops.eventmanagement.entity.Event;
import com.eventops.eventmanagement.entity.Session;
import com.eventops.eventmanagement.exception.BusinessRuleException;
import com.eventops.eventmanagement.exception.ResourceNotFoundException;
import com.eventops.eventmanagement.repository.EventRepository;
import com.eventops.eventmanagement.repository.RegistrationRepository;
import com.eventops.eventmanagement.repository.SessionRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class EventService {

    private final EventRepository eventRepository;
    private final SessionRepository sessionRepository;
    private final RegistrationRepository registrationRepository;

    public EventService(
            EventRepository eventRepository,
            SessionRepository sessionRepository,
            RegistrationRepository registrationRepository
    ) {
        this.eventRepository = eventRepository;
        this.sessionRepository = sessionRepository;
        this.registrationRepository = registrationRepository;
    }

    @Transactional(readOnly = true)
    public List<Event> findAll() {
        return eventRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Event findById(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + id));
    }

    public Event create(Event event) {
        if (eventRepository.existsByEventCode(event.getEventCode())) {
            throw new BusinessRuleException("Event code already exists: " + event.getEventCode());
        }
        validateDates(event.getStartDate(), event.getEndDate());
        event.setId(null);
        return eventRepository.save(event);
    }

    public Event update(Long id, Event updated) {
        Event existing = findById(id);

        if (updated.getEventCode() != null && !updated.getEventCode().equals(existing.getEventCode())
                && eventRepository.existsByEventCode(updated.getEventCode())) {
            throw new BusinessRuleException("Event code already exists: " + updated.getEventCode());
        }

        validateDates(updated.getStartDate(), updated.getEndDate());

        List<Session> existingSessions = sessionRepository.findByEventId(id);
        for (Session session : existingSessions) {
            LocalDate sessionStart = session.getStartTime().toLocalDate();
            LocalDate sessionEnd = session.getEndTime().toLocalDate();
            if (sessionStart.isBefore(updated.getStartDate()) || sessionEnd.isAfter(updated.getEndDate())) {
                throw new BusinessRuleException(
                        "Cannot update event dates because existing session '" + session.getTitle()
                                + "' falls outside the new date range."
                );
            }
        }

        long activeRegistrations = registrationRepository.countActiveByEventId(id);
        if (updated.getMaxCapacity() != null && updated.getMaxCapacity() < activeRegistrations) {
            throw new BusinessRuleException(
                    "Maximum capacity (" + updated.getMaxCapacity()
                            + ") cannot be below current active registrations (" + activeRegistrations + ")."
            );
        }

        existing.setEventCode(updated.getEventCode());
        existing.setTitle(updated.getTitle());
        existing.setEventType(updated.getEventType());
        existing.setDescription(updated.getDescription());
        existing.setStartDate(updated.getStartDate());
        existing.setEndDate(updated.getEndDate());
        existing.setMaxCapacity(updated.getMaxCapacity());
        if (updated.getStatus() != null) {
            existing.setStatus(updated.getStatus());
        }

        return eventRepository.save(existing);
    }

    public void delete(Long id) {
        Event existing = findById(id);
        long activeRegistrations = registrationRepository.countActiveByEventId(id);
        if (activeRegistrations > 0) {
            throw new BusinessRuleException(
                    "Cannot delete event because it has " + activeRegistrations
                            + " active registration(s). Consider setting its status to CANCELLED instead."
            );
        }
        eventRepository.delete(existing);
    }

    private void validateDates(LocalDate startDate, LocalDate endDate) {
        if (startDate == null || endDate == null) {
            throw new BusinessRuleException("Start date and end date are required.");
        }
        if (endDate.isBefore(startDate)) {
            throw new BusinessRuleException("End date cannot be before start date.");
        }
    }
}
