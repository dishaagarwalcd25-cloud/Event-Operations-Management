import { Event } from './event.model';
import { Speaker } from './speaker.model';
import { Venue } from './venue.model';

export interface EntityIdRef {
  id: number;
}

export interface Session {
  id: number;
  title: string;
  description?: string | null;
  event: Event;
  venue: Venue;
  speaker: Speaker;
  startTime: string;
  endTime: string;
  sessionCapacity: number;
}

export interface SessionPayload {
  title: string;
  description?: string | null;
  event: EntityIdRef;
  venue: EntityIdRef;
  speaker: EntityIdRef;
  startTime: string;
  endTime: string;
  sessionCapacity: number;
}
