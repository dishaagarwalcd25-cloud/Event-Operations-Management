package com.eventops.eventmanagement.service;

import com.eventops.eventmanagement.entity.Event;
import com.eventops.eventmanagement.entity.Registration;
import com.eventops.eventmanagement.repository.EventRepository;
import com.eventops.eventmanagement.repository.RegistrationRepository;
import com.eventops.eventmanagement.repository.SessionRepository;
import com.eventops.eventmanagement.repository.SpeakerRepository;
import com.eventops.eventmanagement.repository.VenueRepository;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private static final String STATUS_CANCELLED = "CANCELLED";
    private static final int UPCOMING_EVENTS_LIMIT = 5;

    private final VenueRepository venueRepository;
    private final EventRepository eventRepository;
    private final SpeakerRepository speakerRepository;
    private final SessionRepository sessionRepository;
    private final RegistrationRepository registrationRepository;

    public DashboardService(
            VenueRepository venueRepository,
            EventRepository eventRepository,
            SpeakerRepository speakerRepository,
            SessionRepository sessionRepository,
            RegistrationRepository registrationRepository
    ) {
        this.venueRepository = venueRepository;
        this.eventRepository = eventRepository;
        this.speakerRepository = speakerRepository;
        this.sessionRepository = sessionRepository;
        this.registrationRepository = registrationRepository;
    }

    public Map<String, Object> getDashboardSummary() {
        List<Registration> registrations = registrationRepository.findAll();
        long cancelledRegistrations = registrations.stream()
                .filter(reg -> STATUS_CANCELLED.equals(reg.getStatus()))
                .count();
        long activeRegistrations = registrations.size() - cancelledRegistrations;

        Map<String, Long> totals = new LinkedHashMap<>();
        totals.put("venues", venueRepository.count());
        totals.put("events", eventRepository.count());
        totals.put("speakers", speakerRepository.count());
        totals.put("sessions", sessionRepository.count());
        totals.put("registrations", (long) registrations.size());

        LocalDate today = LocalDate.now();
        List<Map<String, Object>> upcomingEvents = eventRepository.findAll().stream()
                .filter(event -> event.getStartDate() != null && !event.getStartDate().isBefore(today))
                .sorted(Comparator.comparing(Event::getStartDate))
                .limit(UPCOMING_EVENTS_LIMIT)
                .map(this::toUpcomingEventSummary)
                .toList();

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totals", totals);
        summary.put("activeRegistrations", activeRegistrations);
        summary.put("cancelledRegistrations", cancelledRegistrations);
        summary.put("upcomingEvents", upcomingEvents);
        return summary;
    }

    private Map<String, Object> toUpcomingEventSummary(Event event) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", event.getId());
        item.put("eventCode", event.getEventCode());
        item.put("title", event.getTitle());
        item.put("startDate", event.getStartDate());
        item.put("endDate", event.getEndDate());
        item.put("status", event.getStatus());
        item.put("maxCapacity", event.getMaxCapacity());
        item.put("activeRegistrations", registrationRepository.countActiveByEventId(event.getId()));
        return item;
    }
}
