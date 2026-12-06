import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Registration, RegistrationPayload } from '../models/registration.model';
import { BaseCrudService } from './base-crud.service';

@Injectable({ providedIn: 'root' })
export class RegistrationService extends BaseCrudService<Registration, RegistrationPayload> {
  constructor() {
    super('registrations');
  }

  override getAll(eventId?: number, search?: string): Observable<Registration[]> {
    let params = new HttpParams();
    if (eventId !== undefined && eventId !== null) {
      params = params.set('eventId', eventId);
    }
    if (search && search.trim().length > 0) {
      params = params.set('search', search.trim());
    }
    return this.fetchWithParams(params);
  }
}
