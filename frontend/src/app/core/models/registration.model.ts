import { Event } from './event.model';
import { EntityIdRef } from './session.model';

export type RegistrationStatus = 'CONFIRMED' | 'CHECKED_IN' | 'CANCELLED';

export interface Registration {
  id: number;
  event: Event;
  attendeeName: string;
  attendeeEmail: string;
  phone?: string | null;
  ticketCode: string;
  status: RegistrationStatus;
  registrationDate: string;
}

export interface RegistrationPayload {
  event: EntityIdRef;
  attendeeName: string;
  attendeeEmail: string;
  phone?: string | null;
  ticketCode?: string | null;
  status?: RegistrationStatus;
  registrationDate?: string | null;
}
