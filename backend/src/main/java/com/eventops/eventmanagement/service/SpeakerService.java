package com.eventops.eventmanagement.service;

import com.eventops.eventmanagement.entity.Speaker;
import com.eventops.eventmanagement.exception.BusinessRuleException;
import com.eventops.eventmanagement.exception.ResourceNotFoundException;
import com.eventops.eventmanagement.repository.SessionRepository;
import com.eventops.eventmanagement.repository.SpeakerRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class SpeakerService {

    private final SpeakerRepository speakerRepository;
    private final SessionRepository sessionRepository;

    public SpeakerService(SpeakerRepository speakerRepository, SessionRepository sessionRepository) {
        this.speakerRepository = speakerRepository;
        this.sessionRepository = sessionRepository;
    }

    @Transactional(readOnly = true)
    public List<Speaker> findAll() {
        return speakerRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Speaker findById(Long id) {
        return speakerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Speaker not found with id: " + id));
    }

    public Speaker create(Speaker speaker) {
        if (speakerRepository.existsByEmail(speaker.getEmail())) {
            throw new BusinessRuleException("Speaker email already exists: " + speaker.getEmail());
        }
        speaker.setId(null);
        return speakerRepository.save(speaker);
    }

    public Speaker update(Long id, Speaker updated) {
        Speaker existing = findById(id);

        if (updated.getEmail() != null && !updated.getEmail().equals(existing.getEmail())
                && speakerRepository.existsByEmail(updated.getEmail())) {
            throw new BusinessRuleException("Speaker email already exists: " + updated.getEmail());
        }

        existing.setFullName(updated.getFullName());
        existing.setEmail(updated.getEmail());
        existing.setPhone(updated.getPhone());
        existing.setOrganization(updated.getOrganization());
        existing.setExpertise(updated.getExpertise());
        existing.setBio(updated.getBio());

        return speakerRepository.save(existing);
    }

    public void delete(Long id) {
        Speaker existing = findById(id);
        boolean hasSessions = sessionRepository.findAll().stream()
                .anyMatch(session -> session.getSpeaker() != null && id.equals(session.getSpeaker().getId()));
        if (hasSessions) {
            throw new BusinessRuleException("Cannot delete speaker because they are assigned to existing sessions.");
        }
        speakerRepository.delete(existing);
    }
}
