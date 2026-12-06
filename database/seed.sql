-- ============================================================================
-- EventFlow - Sample Seed Data for event_management
-- Prerequisites: Run database/schema.sql first.
-- Idempotency: Uses NOT EXISTS guards keyed on unique business identifiers
-- (venue_code, event_code, email, ticket_code, and session slot) so it inserts
-- 3 venues, 2 events, 3 speakers, 5 sessions, and 4 registrations on a fresh
-- database and safely skips existing seed rows if executed repeatedly.
-- ============================================================================

USE event_management;

-- 1. VENUES (3 records)
INSERT INTO venues (venue_code, name, location, address, city, capacity, facilities, status)
SELECT 'VEN-001', 'CyberDome Main Auditorium', 'Block A, Level 1', '101 Tech Park Ave', 'Bengaluru', 500, '4K Laser Projector, Dolby Atmos, Fiber Uplink, Stage Rigging', 'AVAILABLE'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM venues WHERE venue_code = 'VEN-001');

INSERT INTO venues (venue_code, name, location, address, city, capacity, facilities, status)
SELECT 'VEN-002', 'Neon Nexus Lab', 'Block B, Level 3', '101 Tech Park Ave', 'Bengaluru', 120, 'Dual Smart Boards, 60 Workstations, High-Speed Wi-Fi 6E', 'AVAILABLE'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM venues WHERE venue_code = 'VEN-002');

INSERT INTO venues (venue_code, name, location, address, city, capacity, facilities, status)
SELECT 'VEN-003', 'SynthWave Seminar Hall', 'Innovation Wing, Level 2', '45 Cyber Boulevard', 'Hyderabad', 200, 'Acoustic Panels, Live Stream Rig, Modular Seating', 'MAINTENANCE'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM venues WHERE venue_code = 'VEN-003');

-- 2. EVENTS (2 records)
INSERT INTO events (event_code, title, event_type, description, start_date, end_date, max_capacity, status)
SELECT 'EVT-2027-01', 'NeonGrid Tech Summit 2027', 'CONFERENCE', 'Flagship annual engineering, AI systems, and cloud architecture summit.', '2027-03-15', '2027-03-17', 450, 'PUBLISHED'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM events WHERE event_code = 'EVT-2027-01');

INSERT INTO events (event_code, title, event_type, description, start_date, end_date, max_capacity, status)
SELECT 'EVT-2027-02', 'Quantum & CyberSec Conclave', 'WORKSHOP', 'Hands-on security operations and quantum-safe cryptography workshops.', '2027-04-12', '2027-04-13', 100, 'DRAFT'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM events WHERE event_code = 'EVT-2027-02');

-- 3. SPEAKERS (3 records)
INSERT INTO speakers (full_name, email, phone, organization, expertise, bio)
SELECT 'Dr. Aria Vance', 'aria.vance@nexora.io', '+91-9876501122', 'Nexora AI Labs', 'Distributed Systems & LLM Inference', 'Principal architect specializing in low-latency inference clusters.'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM speakers WHERE email = 'aria.vance@nexora.io');

INSERT INTO speakers (full_name, email, phone, organization, expertise, bio)
SELECT 'Kaelen Mercer', 'kaelen.mercer@cybershield.dev', '+91-9876503344', 'CyberShield Corp', 'Zero-Trust Cloud Security', 'Lead security researcher focused on container runtime defense.'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM speakers WHERE email = 'kaelen.mercer@cybershield.dev');

INSERT INTO speakers (full_name, email, phone, organization, expertise, bio)
SELECT 'Meera Krishnan', 'meera.k@quantumedge.in', '+91-9876505566', 'QuantumEdge India', 'Post-Quantum Cryptography', 'Author and cryptography lead building enterprise migration frameworks.'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM speakers WHERE email = 'meera.k@quantumedge.in');

-- 4. SESSIONS (5 records)
-- Relationships resolved via event_code, venue_code, and speaker email.
-- All times fall within parent event dates, capacities <= venue capacity,
-- and zero venue or speaker time overlaps exist.
INSERT INTO sessions (title, description, event_id, venue_id, speaker_id, start_time, end_time, session_capacity)
SELECT
    'Keynote: Neural Infrastructure at Scale',
    'Architectural patterns for multi-region AI serving.',
    e.id,
    v.id,
    s.id,
    '2027-03-15 09:30:00',
    '2027-03-15 11:00:00',
    450
FROM events e
JOIN venues v ON v.venue_code = 'VEN-001'
JOIN speakers s ON s.email = 'aria.vance@nexora.io'
WHERE e.event_code = 'EVT-2027-01'
  AND NOT EXISTS (
      SELECT 1 FROM sessions sx
      WHERE sx.event_id = e.id AND sx.venue_id = v.id AND sx.start_time = '2027-03-15 09:30:00'
  );

INSERT INTO sessions (title, description, event_id, venue_id, speaker_id, start_time, end_time, session_capacity)
SELECT
    'Hands-On Zero-Trust Kubernetes Lab',
    'Implementing workload identity and eBPF network policies.',
    e.id,
    v.id,
    s.id,
    '2027-03-15 09:30:00',
    '2027-03-15 11:30:00',
    100
FROM events e
JOIN venues v ON v.venue_code = 'VEN-002'
JOIN speakers s ON s.email = 'kaelen.mercer@cybershield.dev'
WHERE e.event_code = 'EVT-2027-01'
  AND NOT EXISTS (
      SELECT 1 FROM sessions sx
      WHERE sx.event_id = e.id AND sx.venue_id = v.id AND sx.start_time = '2027-03-15 09:30:00'
  );

INSERT INTO sessions (title, description, event_id, venue_id, speaker_id, start_time, end_time, session_capacity)
SELECT
    'Post-Quantum TLS Migration Blueprint',
    'Hybrid key exchange strategies for production APIs.',
    e.id,
    v.id,
    s.id,
    '2027-03-15 11:30:00',
    '2027-03-15 13:00:00',
    350
FROM events e
JOIN venues v ON v.venue_code = 'VEN-001'
JOIN speakers s ON s.email = 'meera.k@quantumedge.in'
WHERE e.event_code = 'EVT-2027-01'
  AND NOT EXISTS (
      SELECT 1 FROM sessions sx
      WHERE sx.event_id = e.id AND sx.venue_id = v.id AND sx.start_time = '2027-03-15 11:30:00'
  );

INSERT INTO sessions (title, description, event_id, venue_id, speaker_id, start_time, end_time, session_capacity)
SELECT
    'Adversarial Red-Teaming for AI Pipelines',
    'Simulating prompt injection and model extraction defenses.',
    e.id,
    v.id,
    s.id,
    '2027-04-12 10:00:00',
    '2027-04-12 12:30:00',
    100
FROM events e
JOIN venues v ON v.venue_code = 'VEN-002'
JOIN speakers s ON s.email = 'aria.vance@nexora.io'
WHERE e.event_code = 'EVT-2027-02'
  AND NOT EXISTS (
      SELECT 1 FROM sessions sx
      WHERE sx.event_id = e.id AND sx.venue_id = v.id AND sx.start_time = '2027-04-12 10:00:00'
  );

INSERT INTO sessions (title, description, event_id, venue_id, speaker_id, start_time, end_time, session_capacity)
SELECT
    'Cloud Runtime Forensics & Threat Hunting',
    'Capturing telemetry and isolating compromised workloads in real time.',
    e.id,
    v.id,
    s.id,
    '2027-04-13 10:00:00',
    '2027-04-13 12:00:00',
    100
FROM events e
JOIN venues v ON v.venue_code = 'VEN-001'
JOIN speakers s ON s.email = 'kaelen.mercer@cybershield.dev'
WHERE e.event_code = 'EVT-2027-02'
  AND NOT EXISTS (
      SELECT 1 FROM sessions sx
      WHERE sx.event_id = e.id AND sx.venue_id = v.id AND sx.start_time = '2027-04-13 10:00:00'
  );

-- 5. REGISTRATIONS (4 records)
-- Relationships resolved via event_code.
-- Includes CONFIRMED, CHECKED_IN, and CANCELLED examples; active counts < max_capacity.
INSERT INTO registrations (event_id, attendee_name, attendee_email, phone, ticket_code, status, registration_date)
SELECT
    e.id,
    'Rohan Deshmukh',
    'rohan.d@college.edu',
    '+91-9123456701',
    'EF-2027-0001',
    'CONFIRMED',
    '2027-02-10 10:15:00'
FROM events e
WHERE e.event_code = 'EVT-2027-01'
  AND NOT EXISTS (SELECT 1 FROM registrations WHERE ticket_code = 'EF-2027-0001');

INSERT INTO registrations (event_id, attendee_name, attendee_email, phone, ticket_code, status, registration_date)
SELECT
    e.id,
    'Ananya Sharma',
    'ananya.s@college.edu',
    '+91-9123456702',
    'EF-2027-0002',
    'CHECKED_IN',
    '2027-02-14 14:30:00'
FROM events e
WHERE e.event_code = 'EVT-2027-01'
  AND NOT EXISTS (SELECT 1 FROM registrations WHERE ticket_code = 'EF-2027-0002');

INSERT INTO registrations (event_id, attendee_name, attendee_email, phone, ticket_code, status, registration_date)
SELECT
    e.id,
    'Vikram Nair',
    'vikram.n@college.edu',
    '+91-9123456703',
    'EF-2027-0003',
    'CANCELLED',
    '2027-02-18 09:05:00'
FROM events e
WHERE e.event_code = 'EVT-2027-01'
  AND NOT EXISTS (SELECT 1 FROM registrations WHERE ticket_code = 'EF-2027-0003');

INSERT INTO registrations (event_id, attendee_name, attendee_email, phone, ticket_code, status, registration_date)
SELECT
    e.id,
    'Priya Menon',
    'priya.m@college.edu',
    '+91-9123456704',
    'EF-2027-0004',
    'CONFIRMED',
    '2027-03-20 16:45:00'
FROM events e
WHERE e.event_code = 'EVT-2027-02'
  AND NOT EXISTS (SELECT 1 FROM registrations WHERE ticket_code = 'EF-2027-0004');

-- ============================================================================
-- 6. VALIDATION QUERIES
-- ============================================================================

-- 6a. Verify expected record counts (3, 2, 3, 5, 4 on a fresh database)
SELECT
    (SELECT COUNT(*) FROM venues) AS venues_count,
    (SELECT COUNT(*) FROM events) AS events_count,
    (SELECT COUNT(*) FROM speakers) AS speakers_count,
    (SELECT COUNT(*) FROM sessions) AS sessions_count,
    (SELECT COUNT(*) FROM registrations) AS registrations_count;

-- 6b. Verify Session -> Event / Venue / Speaker FKs, date ranges, and capacities
SELECT
    s.id AS session_id,
    e.event_code,
    s.title AS session_title,
    v.venue_code,
    v.name AS venue_name,
    sp.full_name AS speaker_name,
    s.start_time,
    s.end_time,
    s.session_capacity,
    v.capacity AS venue_capacity
FROM sessions s
INNER JOIN events e ON s.event_id = e.id
INNER JOIN venues v ON s.venue_id = v.id
INNER JOIN speakers sp ON s.speaker_id = sp.id
ORDER BY s.start_time;

-- 6c. Verify Registration -> Event FKs and active vs. cancelled capacity counts
SELECT
    e.event_code,
    e.title AS event_title,
    e.max_capacity,
    COUNT(r.id) AS total_registrations,
    SUM(CASE WHEN r.status <> 'CANCELLED' THEN 1 ELSE 0 END) AS active_registrations,
    SUM(CASE WHEN r.status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelled_registrations
FROM events e
LEFT JOIN registrations r ON r.event_id = e.id
GROUP BY e.id, e.event_code, e.title, e.max_capacity
ORDER BY e.event_code;
