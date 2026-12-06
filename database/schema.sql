-- ============================================================================
-- EventFlow - Event Operations Management Portal
-- Database: event_management (MySQL 8.0+)
-- Strictly 5 persistent tables: venues, events, speakers, sessions, registrations
-- ============================================================================

CREATE DATABASE IF NOT EXISTS event_management
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE event_management;

-- ----------------------------------------------------------------------------
-- 1. VENUES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS venues (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    venue_code VARCHAR(30) NOT NULL,
    name VARCHAR(120) NOT NULL,
    location VARCHAR(150) NOT NULL,
    address VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    capacity INT NOT NULL,
    facilities TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',

    CONSTRAINT uq_venues_code UNIQUE (venue_code),
    CONSTRAINT uq_venues_name UNIQUE (name),
    CONSTRAINT chk_venues_capacity CHECK (capacity > 0),
    CONSTRAINT chk_venues_status CHECK (status IN ('AVAILABLE', 'MAINTENANCE')),

    INDEX idx_venues_city_status (city, status)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. EVENTS
-- Note: Events do not hold venue_id directly; venue association happens via sessions.
--       max_capacity governs total active (non-cancelled) registrations.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_code VARCHAR(30) NOT NULL,
    title VARCHAR(150) NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    description TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    max_capacity INT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'DRAFT',

    CONSTRAINT uq_events_code UNIQUE (event_code),
    CONSTRAINT chk_events_dates CHECK (end_date >= start_date),
    CONSTRAINT chk_events_max_capacity CHECK (max_capacity > 0),
    CONSTRAINT chk_events_status CHECK (status IN ('DRAFT', 'PUBLISHED', 'ONGOING', 'COMPLETED', 'CANCELLED')),

    INDEX idx_events_status_dates (status, start_date, end_date),
    INDEX idx_events_type (event_type)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. SPEAKERS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS speakers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(25),
    organization VARCHAR(150),
    expertise VARCHAR(150),
    bio TEXT,

    CONSTRAINT uq_speakers_email UNIQUE (email),

    INDEX idx_speakers_expertise (expertise),
    INDEX idx_speakers_organization (organization)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. SESSIONS
-- Connects Event + Venue + Speaker with session_capacity and time bounds.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    event_id BIGINT NOT NULL,
    venue_id BIGINT NOT NULL,
    speaker_id BIGINT NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    session_capacity INT NOT NULL,

    CONSTRAINT fk_sessions_event FOREIGN KEY (event_id)
        REFERENCES events(id) ON DELETE CASCADE,
    CONSTRAINT fk_sessions_venue FOREIGN KEY (venue_id)
        REFERENCES venues(id) ON DELETE RESTRICT,
    CONSTRAINT fk_sessions_speaker FOREIGN KEY (speaker_id)
        REFERENCES speakers(id) ON DELETE RESTRICT,
    CONSTRAINT chk_sessions_times CHECK (end_time > start_time),
    CONSTRAINT chk_sessions_capacity CHECK (session_capacity > 0),

    INDEX idx_sessions_event_time (event_id, start_time, end_time),
    INDEX idx_sessions_venue_time (venue_id, start_time, end_time),
    INDEX idx_sessions_speaker_time (speaker_id, start_time, end_time)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 5. REGISTRATIONS
-- Active registrations (status <> 'CANCELLED') count toward event max_capacity.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS registrations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id BIGINT NOT NULL,
    attendee_name VARCHAR(120) NOT NULL,
    attendee_email VARCHAR(150) NOT NULL,
    phone VARCHAR(25),
    ticket_code VARCHAR(40) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'CONFIRMED',
    registration_date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_registrations_event FOREIGN KEY (event_id)
        REFERENCES events(id) ON DELETE CASCADE,
    CONSTRAINT uq_registrations_ticket_code UNIQUE (ticket_code),
    CONSTRAINT chk_registrations_status CHECK (status IN ('CONFIRMED', 'CHECKED_IN', 'CANCELLED')),

    INDEX idx_registrations_event_email (event_id, attendee_email),
    INDEX idx_registrations_event_status (event_id, status),
    INDEX idx_registrations_date (registration_date)
) ENGINE=InnoDB;
