# EventFlow - Event Operations Management Portal

## 1. Overview

### Problem Statement
Organizing multi-track conferences, technical workshops, and internal company events involves coordinating shared venues, speaker schedules, session capacities, and attendee registrations. Managing these dependencies across spreadsheets or disconnected tools leads to double-booked rooms, overlapping speaker slots, over-allocated session capacities, and inaccurate attendee headcounts.

### Objective
**EventFlow** provides a unified operations portal backed by a relational MySQL database and a Spring Boot REST API to manage venues, events, speakers, scheduled sessions, and attendee registrations while enforcing scheduling, capacity, and referential integrity rules consistently across the backend and UI.

### Target Users
- **Event Operations Managers**: Create and publish events, configure capacities, and monitor overall fill rates on the Dashboard.
- **Program & Track Coordinators**: Schedule sessions, assign speakers and rooms, and resolve timetable conflicts.
- **Venue & Logistics Coordinators**: Maintain venue inventories, room capacities, and `AVAILABLE` / `MAINTENANCE` status.
- **Registration Desk Staff**: Issue and update attendee tickets, mark check-ins (`CHECKED_IN`), handle cancellations, and export filtered attendee lists to CSV.

### Scope
**Included in scope:**
- Operational dashboard with aggregate counts, active vs. cancelled registration breakdown, and upcoming event capacity bars.
- Full CRUD workflows for Venues, Speakers, Events, Sessions (Timetable & Table views), and Registrations (with client-side filtering and CSV export).
- Server-side business rule validation and structured JSON error reporting (`400`, `404`, `409`).

**Excluded from scope:**
- Online ticket payments, invoicing, and payment gateway integration.
- QR code generation or hardware QR/barcode ticket scanning.
- Automated email/SMS marketing campaigns or bulk notifications.
- User authentication, role-based access control (RBAC), and security login flows.

---

## 2. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Angular 22 (`@angular/core` ^22.3.0, standalone components, signals, reactive forms, `@angular/router`, `@angular/common/http`), Tailwind CSS v4 (`@tailwindcss/postcss`), TypeScript ~6.0.2 |
| **Backend** | Spring Boot 4.2.0 (`spring-boot-starter-webmvc`, `spring-boot-starter-data-jpa`, `spring-boot-starter-validation`), Java 21, Maven Wrapper (`mvnw.cmd`) |
| **Persistence** | Spring Data JPA / Hibernate (`ddl-auto=none`), MySQL Connector/J |
| **Database** | MySQL 8.0+ (InnoDB engine, `utf8mb4_unicode_ci`) |

---

## 3. Project Structure

```text
Event-Operations-Management/
├── database/
│   ├── schema.sql                       # Creates event_management DB and 5 InnoDB tables
│   └── seed.sql                         # Idempotent sample seed data + validation queries
├── backend/
│   ├── mvnw.cmd                         # Maven Wrapper for Windows
│   ├── pom.xml                          # Spring Boot 4.2.0 / Java 21 project configuration
│   └── src/main/
│       ├── java/com/eventops/eventmanagement/
│       │   ├── config/                  # CORS configuration (allows http://localhost:4200)
│       │   ├── controller/              # REST controllers (/api/dashboard, venues, events, speakers, sessions, registrations)
│       │   ├── entity/                  # JPA entities mapped to the 5 tables
│       │   ├── exception/               # ResourceNotFoundException, BusinessRuleException, GlobalExceptionHandler
│       │   ├── repository/              # Spring Data JPA repositories & overlap/count queries
│       │   └── service/                 # Business rules & transactional operations
│       └── resources/
│           ├── application.properties   # Base datasource, JPA, profile & port 8080 config
│           └── application-local.properties  # Git-ignored local MySQL password (created per machine)
└── frontend/
    ├── angular.json                     # Angular CLI build/serve configuration
    ├── package.json                     # Angular 22 & Tailwind CSS v4 dependencies
    └── src/
        ├── styles.css                   # Glassmorphism theme (.glass, .btn-gradient, .table-glass, etc.)
        └── app/
            ├── app.ts / app.html / app.routes.ts
            ├── core/                    # api.config.ts, TypeScript models, HTTP CRUD services, extractApiError helper
            ├── shared/                  # ToastService + ToastContainer, ConfirmService + ConfirmDialog, StatusBadge, EmptyState, LoadingSkeleton
            └── features/                # Dashboard, Venues, Speakers, Events (list/form/detail), Sessions, Registrations
```

---

## 4. Database

The `event_management` database uses MySQL 8.0+ InnoDB with **5 persistent tables** defined in [database/schema.sql](database/schema.sql):

| Table | Purpose | Primary Key | Foreign Keys & Delete Rules | Unique & Check Constraints |
| :--- | :--- | :--- | :--- | :--- |
| **`venues`** | Stores event spaces, locations, capacities, facilities, and availability | `id` (`BIGINT AUTO_INCREMENT`) | — | `UNIQUE (venue_code)`, `UNIQUE (name)`, `CHECK (capacity > 0)`, `CHECK (status IN ('AVAILABLE', 'MAINTENANCE'))` |
| **`events`** | Stores events, event types, date windows, max registration capacity, and lifecycle status | `id` (`BIGINT AUTO_INCREMENT`) | — | `UNIQUE (event_code)`, `CHECK (end_date >= start_date)`, `CHECK (max_capacity > 0)`, `CHECK (status IN ('DRAFT', 'PUBLISHED', 'ONGOING', 'COMPLETED', 'CANCELLED'))` |
| **`speakers`** | Stores speaker profiles, contact details, organization, expertise, and bio | `id` (`BIGINT AUTO_INCREMENT`) | — | `UNIQUE (email)` |
| **`sessions`** | Connects an Event, Venue, and Speaker to a scheduled time slot and session capacity | `id` (`BIGINT AUTO_INCREMENT`) | `event_id` → `events(id)` **`ON DELETE CASCADE`**<br>`venue_id` → `venues(id)` **`ON DELETE RESTRICT`**<br>`speaker_id` → `speakers(id)` **`ON DELETE RESTRICT`** | `CHECK (end_time > start_time)`, `CHECK (session_capacity > 0)` |
| **`registrations`** | Stores attendee registrations, issued ticket codes, statuses, and registration timestamps | `id` (`BIGINT AUTO_INCREMENT`) | `event_id` → `events(id)` **`ON DELETE CASCADE`** | `UNIQUE (ticket_code)`, `CHECK (status IN ('CONFIRMED', 'CHECKED_IN', 'CANCELLED'))` |

---

## 5. Setup and Run Instructions (Windows)

### Prerequisites
- **MySQL 8.0+** and **MySQL Workbench** (running on `localhost:3306`)
- **Java 21 (JDK 21)**
- **Node.js & npm** (for Angular CLI)

### Step-by-Step Setup

1. **Create the database schema and load sample data**
   - Open **MySQL Workbench** and connect to your local MySQL server.
   - Open and execute `database/schema.sql` to create the `event_management` database and all 5 tables.
   - Open and execute `database/seed.sql` to insert the initial sample dataset (the script is idempotent and also runs verification queries at the end).

2. **Configure the local MySQL password**
   - Create the file `backend/src/main/resources/application-local.properties` containing:
     ```properties
     spring.datasource.password=<your MySQL password>
     ```
   - `backend/src/main/resources/application.properties` activates the `local` profile (`spring.profiles.active=local`) and connects as `root` to `jdbc:mysql://localhost:3306/event_management`.
   - `application-local.properties` is listed in `backend/.gitignore` — **never commit it or expose your password**.

3. **Start the Spring Boot backend (port `8080`)**
   ```powershell
   cd backend
   .\mvnw.cmd spring-boot:run
   ```
   Verify the API is listening at `http://localhost:8080/api/dashboard`.

4. **Start the Angular frontend (port `4200`)**
   In a separate terminal:
   ```powershell
   cd frontend
   npm install
   npx ng serve
   ```
   (If `ng` is installed globally, `ng serve` can be run directly.)

5. **Open the application**
   - Navigate to **http://localhost:4200** in your browser.

---

## 6. REST API Summary

All endpoints are served under `http://localhost:8080/api`. Errors return structured JSON (`timestamp`, `status`, `error`, `message`, `details`).

| Method | Path | Query Params | Purpose | Typical Status Codes |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard` | — | Returns entity totals, active/cancelled registration counts, and up to 5 upcoming events with active registration counts | `200` |
| `GET` | `/api/venues` | — | List all venues | `200` |
| `GET` | `/api/venues/{id}` | — | Get a single venue by ID | `200`, `404` |
| `POST` | `/api/venues` | — | Create a new venue | `201`, `400`, `409` |
| `PUT` | `/api/venues/{id}` | — | Update an existing venue | `200`, `400`, `404`, `409` |
| `DELETE` | `/api/venues/{id}` | — | Delete a venue (blocked if referenced by sessions) | `204`, `404`, `409` |
| `GET` | `/api/events` | — | List all events | `200` |
| `GET` | `/api/events/{id}` | — | Get a single event by ID | `200`, `404` |
| `POST` | `/api/events` | — | Create a new event | `201`, `400`, `409` |
| `PUT` | `/api/events/{id}` | — | Update an existing event (checks session dates & capacity floor) | `200`, `400`, `404`, `409` |
| `DELETE` | `/api/events/{id}` | — | Delete an event (blocked if it has active registrations) | `204`, `404`, `409` |
| `GET` | `/api/speakers` | — | List all speakers | `200` |
| `GET` | `/api/speakers/{id}` | — | Get a single speaker by ID | `200`, `404` |
| `POST` | `/api/speakers` | — | Create a new speaker | `201`, `400`, `409` |
| `PUT` | `/api/speakers/{id}` | — | Update an existing speaker | `200`, `400`, `404`, `409` |
| `DELETE` | `/api/speakers/{id}` | — | Delete a speaker (blocked if assigned to sessions) | `204`, `404`, `409` |
| `GET` | `/api/sessions` | `eventId` (optional) | List all sessions, or filter by `eventId` | `200` |
| `GET` | `/api/sessions/{id}` | — | Get a single session by ID | `200`, `404` |
| `POST` | `/api/sessions` | — | Schedule a session (validates dates, capacity, venue & speaker overlaps) | `201`, `400`, `404`, `409` |
| `PUT` | `/api/sessions/{id}` | — | Update a session | `200`, `400`, `404`, `409` |
| `DELETE` | `/api/sessions/{id}` | — | Delete a session | `204`, `404` |
| `GET` | `/api/registrations` | `eventId`, `search` *(supported in `RegistrationService`; controller currently returns all and frontend filters client-side)* | List registrations | `200` |
| `GET` | `/api/registrations/{id}` | — | Get a single registration by ID | `200`, `404` |
| `POST` | `/api/registrations` | — | Create a registration (auto-generates unique `EF-YYYY-XXXX` ticket code if omitted) | `201`, `400`, `404`, `409` |
| `PUT` | `/api/registrations/{id}` | — | Update a registration (validates capacity when reactivating or moving events) | `200`, `400`, `404`, `409` |
| `DELETE` | `/api/registrations/{id}` | — | Delete a registration | `204`, `404` |

**Status Code Reference:**
- `200 OK` / `201 Created` / `204 No Content`: Successful read, create, or delete.
- `400 Bad Request`: Bean Validation (`@Valid`) field errors (`details` array) or malformed JSON/date format.
- `404 Not Found`: Requested entity ID does not exist (`ResourceNotFoundException`).
- `409 Conflict`: Business rule violation (`BusinessRuleException`) or database unique/foreign-key constraint (`DataIntegrityViolationException`).

---

## 7. Business Rules & Enforcement Layers

| Business Rule | Database Constraint (`schema.sql`) | Service Layer (`backend/.../service/`) |
| :--- | :--- | :--- |
| **Venue & Speaker Overlap** | Indexed (`idx_sessions_venue_time`, `idx_sessions_speaker_time`) | **`SessionService`** queries `SessionRepository.countVenueOverlaps` and `countSpeakerOverlaps` (`startTime < newEnd && endTime > newStart`, excluding self on update) and throws `409 Conflict`. |
| **Session Capacity vs. Venue Capacity** | `CHECK (capacity > 0)`, `CHECK (session_capacity > 0)` | **`SessionService`** rejects sessions where `sessionCapacity > venue.capacity` (`409 Conflict`). |
| **Sessions Within Event Dates** | `CHECK (end_date >= start_date)`, `CHECK (end_time > start_time)` | **`SessionService`** checks session start/end dates fall inside `[event.startDate, event.endDate]`. **`EventService.update`** blocks shrinking event dates if any existing session would fall outside (`409 Conflict`). |
| **Registration Capacity & Open Status** | `CHECK (max_capacity > 0)` | **`RegistrationService`** blocks registering for `CANCELLED` or `COMPLETED` events and enforces `activeRegistrations < event.maxCapacity` on create, reactivation, or event transfer (`409 Conflict`). **`EventService.update`** blocks lowering `maxCapacity` below current active registrations. |
| **Cancelled Registrations Excluded** | `CHECK (status IN ('CONFIRMED', 'CHECKED_IN', 'CANCELLED'))` | **`RegistrationRepository.countActiveByEventId`**, **`DashboardService`**, **`EventService`**, and **`RegistrationService`** exclude `CANCELLED` rows from capacity utilization counts. |
| **Delete Restrictions & Status Cancellation** | `ON DELETE RESTRICT` on `sessions.venue_id` & `sessions.speaker_id`; `ON DELETE CASCADE` on `sessions.event_id` & `registrations.event_id` | **`VenueService.delete`** blocks deleting a venue used by sessions (suggests `MAINTENANCE`); **`SpeakerService.delete`** blocks deleting an assigned speaker; **`EventService.delete`** blocks deleting an event with active registrations (suggests setting status to `CANCELLED`). |
| **Unique Identifiers** | `UNIQUE` on `venues.venue_code`, `venues.name`, `events.event_code`, `speakers.email`, `registrations.ticket_code` | Checked in **`VenueService`**, **`EventService`**, **`SpeakerService`**, and **`RegistrationService`** to return descriptive `409 Conflict` messages. |

---

## 8. Frontend Pages

| Page | Route(s) | Key Capabilities |
| :--- | :--- | :--- |
| **Dashboard** | `/dashboard` | Five KPI stat cards, interactive active vs. cancelled registration donut chart, upcoming event fill-rate bar chart, and upcoming events capacity list. |
| **Events** | `/events`, `/events/new`, `/events/:id`, `/events/:id/edit` | Event list with search, status filter, and client-calculated registration capacity bars; dedicated create/edit form with end-date validation; detail view with hero card, stat tiles, event sessions, 5 recent registrations, and "Cancel event" action. |
| **Venues** | `/venues` | Searchable and status-filtered table/cards, Add/Edit modal with field validation and backend error banner, details modal showing "Sessions at this venue", and delete confirmation. |
| **Speakers** | `/speakers` | Search across name/email/organization/expertise, Add/Edit modal with email & length validation, details modal showing "Sessions by this speaker", and delete confirmation. |
| **Sessions** | `/sessions` | **Timetable** (grouped by calendar day, parallel start times side by side on desktop) and **Table** views, event filter (`GET /api/sessions?eventId=...`), Add/Edit modal with capacity/date/time checks + 409 conflict alerts, and details modal showing speaker email and venue vs. session capacity. |
| **Registrations** | `/registrations` | Event dropdown & instant client-side search (name, email, ticket code, event code), event capacity progress card, responsive table/cards, Add/Edit modal (ticket code auto-generated on create), one-click Cancel, Delete, and browser-side `registrations.csv` export. |

---

## 9. Testing

The application was verified end-to-end using **Postman** against `http://localhost:8080/api` and interactive testing through the **Angular UI** at `http://localhost:4200`.

### Key Scenarios Tested
- **Bean Validation (`400 Bad Request`)**: Submitting empty required fields, invalid email formats, or capacities `<= 0` and verifying the `details` array is displayed inside modals/forms.
- **Uniqueness Conflicts (`409 Conflict`)**: Creating duplicate `venueCode`, `venue.name`, `eventCode`, or speaker `email`.
- **Session Scheduling Rules (`409 Conflict`)**:
  - Booking overlapping sessions in the same venue (blocked).
  - Scheduling the same speaker in two overlapping sessions at different venues (blocked).
  - Setting `sessionCapacity` above `venue.capacity` (blocked).
  - Scheduling a session outside its parent event's `startDate`–`endDate` window, or shrinking an event's dates past existing sessions (blocked).
- **Registration & Capacity Rules (`409 Conflict`)**:
  - Registering beyond `event.maxCapacity` (blocked).
  - Cancelling an active registration (`status = CANCELLED`), confirming it frees a capacity slot and allows a new registration, while preventing registration on `CANCELLED` or `COMPLETED` events.
  - Auto-generating `EF-YYYY-XXXX` ticket codes when omitted on create.
- **Delete Restrictions (`409 Conflict`)**: Attempting to delete a venue used by sessions, a speaker assigned to sessions, or an event with active registrations, and verifying error toasts keep the row intact.
- **UI Workflows**: Dashboard metrics refresh, Timetable vs. Table toggle in Sessions, live Registrations filtering + capacity card updates + `registrations.csv` download, and responsive card layouts on smaller viewports.

---

## 10. Notes

- Executing `database/seed.sql` on a fresh `event_management` schema inserts the following sample dataset:
  - **3** venues (`VEN-001` and `VEN-002` `AVAILABLE`; `VEN-003` `MAINTENANCE`)
  - **2** events (`EVT-2027-01` `PUBLISHED`; `EVT-2027-02` `DRAFT`)
  - **3** speakers
  - **5** sessions (with zero venue or speaker time overlaps)
  - **4** registrations (`2` `CONFIRMED`, `1` `CHECKED_IN`, `1` `CANCELLED`)
- `frontend` production build can be verified anytime with `ng build` inside `frontend/`.


## Additional Features

- **Google Maps Embed on Venues**: Venue details modal displays a responsive embedded Google Map built from the venue address and city (with a loading shimmer and graceful fallback when address is empty) plus an "Open in Google Maps" external link.
- **Add to Calendar (`.ics`) on Sessions**: Timetable cards and the session details modal include an "Add to calendar" button that generates an RFC 5545 compliant `.ics` calendar file in the browser and downloads it directly.
- **CSV Export of Registrations**: Browser-side RFC 4180 CSV export (`registrations.csv`) of the currently filtered registration rows.
- **Analytics Dashboard**: Live summary cards, active vs. cancelled registration donut chart, and upcoming event capacity fill-rate bar chart.
