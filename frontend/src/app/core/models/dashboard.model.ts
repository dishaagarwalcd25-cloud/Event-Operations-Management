import { EventStatus } from './event.model';

export interface DashboardTotals {
  venues: number;
  events: number;
  speakers: number;
  sessions: number;
  registrations: number;
}

export interface UpcomingEventSummary {
  id: number;
  eventCode: string;
  title: string;
  startDate: string;
  endDate: string;
  status: EventStatus;
  maxCapacity: number;
  activeRegistrations: number;
}

export interface DashboardSummary {
  totals: DashboardTotals;
  activeRegistrations: number;
  cancelledRegistrations: number;
  upcomingEvents: UpcomingEventSummary[];
}
