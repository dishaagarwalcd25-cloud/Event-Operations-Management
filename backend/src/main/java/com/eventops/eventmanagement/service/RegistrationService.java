package com.eventops.eventmanagement.service;

import com.eventops.eventmanagement.entity.Event;
import com.eventops.eventmanagement.entity.Registration;
import com.eventops.eventmanagement.exception.BusinessRuleException;
import com.eventops.eventmanagement.exception.ResourceNotFoundException;
import com.eventops.eventmanagement.repository.EventRepository;
import com.eventops.eventmanagement.repository.RegistrationRepository;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class RegistrationService {

    private static final String STATUS_CONFIRMED = "CONFIRMED";
    private static final String STATUS_CANCELLED = "CANCELLED";
    private static final String EVENT_STATUS_CANCELLED = "CANCELLED";
    private static final String EVENT_STATUS_COMPLETED = "COMPLETED";

    private final RegistrationRepository registrationRepository;
    private final EventRepository eventRepository;

    public RegistrationService(RegistrationRepository registrationRepository, EventRepository eventRepository) {
        this.registrationRepository = registrationRepository;
        this.eventRepository = eventRepository;
    }

    @Transactional(readOnly = true)
    public List<Registration> findAll() {
        return registrationRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Registration> findAll(Long eventId, String search) {
        List<Registration> registrations = (eventId != null)
                ? registrationRepository.findByEventId(eventId)
                : registrationRepository.findAll();

        if (search == null || search.isBlank()) {
            return registrations;
        }

        String query = search.trim().toLowerCase();
        return registrations.stream()
                .filter(reg -> containsIgnoreCase(reg.getAttendeeName(), query)
                        || containsIgnoreCase(reg.getAttendeeEmail(), query)
                        || containsIgnoreCase(reg.getTicketCode(), query))
                .toList();
    }

    @Transactional(readOnly = true)
    public Registration findById(Long id) {
        return registrationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Registration not found with id: " + id));
    }

    public Registration create(Registration registration) {
        Long eventId = registration.getEvent() != null ? registration.getEvent().getId() : null;
        if (eventId == null) {
            throw new BusinessRuleException("Event id is required.");
        }

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + eventId));

        validateEventOpenForRegistration(event);

        String status = (registration.getStatus() != null && !registration.getStatus().isBlank())
                ? registration.getStatus()
                : STATUS_CONFIRMED;

        if (!STATUS_CANCELLED.equals(status)) {
            ensureCapacityAvailable(event);
        }

        String ticketCode = registration.getTicketCode();
        if (ticketCode == null || ticketCode.isBlank()) {
            ticketCode = generateUniqueTicketCode();
        } else if (registrationRepository.existsByTicketCode(ticketCode)) {
            throw new BusinessRuleException("Ticket code already exists: " + ticketCode);
        }

        registration.setId(null);
        registration.setEvent(event);
        registration.setStatus(status);
        registration.setTicketCode(ticketCode);
        if (registration.getRegistrationDate() == null) {
            registration.setRegistrationDate(LocalDateTime.now());
        }

        return registrationRepository.save(registration);
    }

    public Registration update(Long id, Registration updated) {
        Registration existing = findById(id);

        Event targetEvent = existing.getEvent();
        if (updated.getEvent() != null && updated.getEvent().getId() != null
                && !updated.getEvent().getId().equals(existing.getEvent().getId())) {
            Long newEventId = updated.getEvent().getId();
            targetEvent = eventRepository.findById(newEventId)
                    .orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + newEventId));
        }

        String previousStatus = existing.getStatus();
        String newStatus = (updated.getStatus() != null && !updated.getStatus().isBlank())
                ? updated.getStatus()
                : previousStatus;

        boolean isActiveAfterUpdate = !STATUS_CANCELLED.equals(newStatus);
        boolean wasCancelledBefore = STATUS_CANCELLED.equals(previousStatus);
        boolean eventChanged = !targetEvent.getId().equals(existing.getEvent().getId());

        if (isActiveAfterUpdate && (wasCancelledBefore || eventChanged)) {
            validateEventOpenForRegistration(targetEvent);
            ensureCapacityAvailable(targetEvent);
        }

        if (updated.getTicketCode() != null && !updated.getTicketCode().isBlank()
                && !updated.getTicketCode().equals(existing.getTicketCode())) {
            if (registrationRepository.existsByTicketCode(updated.getTicketCode())) {
                throw new BusinessRuleException("Ticket code already exists: " + updated.getTicketCode());
            }
            existing.setTicketCode(updated.getTicketCode());
        }

        existing.setEvent(targetEvent);
        existing.setAttendeeName(updated.getAttendeeName());
        existing.setAttendeeEmail(updated.getAttendeeEmail());
        existing.setPhone(updated.getPhone());
        existing.setStatus(newStatus);
        if (updated.getRegistrationDate() != null) {
            existing.setRegistrationDate(updated.getRegistrationDate());
        }

        return registrationRepository.save(existing);
    }

    public void delete(Long id) {
        Registration existing = findById(id);
        registrationRepository.delete(existing);
    }

    private void validateEventOpenForRegistration(Event event) {
        if (EVENT_STATUS_CANCELLED.equals(event.getStatus())
                || EVENT_STATUS_COMPLETED.equals(event.getStatus())) {
            throw new BusinessRuleException(
                    "Cannot register for an event with status: " + event.getStatus() + "."
            );
        }
    }

    private void ensureCapacityAvailable(Event event) {
        long activeCount = registrationRepository.countActiveByEventId(event.getId());
        if (activeCount >= event.getMaxCapacity()) {
            throw new BusinessRuleException(
                    "Event '" + event.getTitle() + "' has reached its maximum capacity of "
                            + event.getMaxCapacity() + "."
            );
        }
    }

    private String generateUniqueTicketCode() {
        int year = Year.now().getValue();
        String code;
        do {
            int digits = ThreadLocalRandom.current().nextInt(10000);
            code = String.format("EF-%d-%04d", year, digits);
        } while (registrationRepository.existsByTicketCode(code));
        return code;
    }

    private boolean containsIgnoreCase(String value, String lowerQuery) {
        return value != null && value.toLowerCase().contains(lowerQuery);
    }
}
