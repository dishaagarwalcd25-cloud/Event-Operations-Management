import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Session, SessionPayload } from '../models/session.model';
import { BaseCrudService } from './base-crud.service';

@Injectable({ providedIn: 'root' })
export class SessionService extends BaseCrudService<Session, SessionPayload> {
  constructor() {
    super('sessions');
  }

  override getAll(eventId?: number): Observable<Session[]> {
    let params = new HttpParams();
    if (eventId !== undefined && eventId !== null) {
      params = params.set('eventId', eventId);
    }
    return this.fetchWithParams(params);
  }
}
