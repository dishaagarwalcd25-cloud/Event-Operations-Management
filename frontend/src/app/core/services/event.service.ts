import { Injectable } from '@angular/core';
import { Event, EventPayload } from '../models/event.model';
import { BaseCrudService } from './base-crud.service';

@Injectable({ providedIn: 'root' })
export class EventService extends BaseCrudService<Event, EventPayload> {
  constructor() {
    super('events');
  }
}
