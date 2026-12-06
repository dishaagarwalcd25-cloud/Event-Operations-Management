import { HttpClient, HttpParams } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../api.config';

export abstract class BaseCrudService<T, TPayload> {
  protected readonly http = inject(HttpClient);
  protected readonly resourceUrl: string;

  protected constructor(resourcePath: string) {
    this.resourceUrl = `${API_BASE_URL}/${resourcePath}`;
  }

  getAll(): Observable<T[]> {
    return this.http.get<T[]>(this.resourceUrl);
  }

  protected fetchWithParams(params: HttpParams): Observable<T[]> {
    return this.http.get<T[]>(this.resourceUrl, { params });
  }

  getById(id: number): Observable<T> {
    return this.http.get<T>(`${this.resourceUrl}/${id}`);
  }

  create(payload: TPayload): Observable<T> {
    return this.http.post<T>(this.resourceUrl, payload);
  }

  update(id: number, payload: TPayload): Observable<T> {
    return this.http.put<T>(`${this.resourceUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.resourceUrl}/${id}`);
  }
}
