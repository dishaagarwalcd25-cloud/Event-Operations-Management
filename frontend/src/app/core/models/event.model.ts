export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';

export interface Event {
  id: number;
  eventCode: string;
  title: string;
  eventType: string;
  description?: string | null;
  startDate: string;
  endDate: string;
  maxCapacity: number;
  status: EventStatus;
}

export type EventPayload = Omit<Event, 'id'>;
