import { Injectable } from '@angular/core';
import { Venue, VenuePayload } from '../models/venue.model';
import { BaseCrudService } from './base-crud.service';

@Injectable({ providedIn: 'root' })
export class VenueService extends BaseCrudService<Venue, VenuePayload> {
  constructor() {
    super('venues');
  }
}
