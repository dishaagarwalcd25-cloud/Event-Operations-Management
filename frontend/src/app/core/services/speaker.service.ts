import { Injectable } from '@angular/core';
import { Speaker, SpeakerPayload } from '../models/speaker.model';
import { BaseCrudService } from './base-crud.service';

@Injectable({ providedIn: 'root' })
export class SpeakerService extends BaseCrudService<Speaker, SpeakerPayload> {
  constructor() {
    super('speakers');
  }
}
