import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, forkJoin, map, Observable, of, startWith } from 'rxjs';
import { API_URL } from './api-config';
import { messageOf } from './http-error';
import { DocumentItem, QuotaStatus, ViewState } from './models';

@Injectable({ providedIn: 'root' })
export class DocumentsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);

  getDocuments(): Observable<DocumentItem[]> {
    return this.http.get<DocumentItem[]>(`${this.apiUrl}/api/documents`);
  }

  getQuota(): Observable<QuotaStatus> {
    return this.http.get<QuotaStatus>(`${this.apiUrl}/api/documents/quota`);
  }

  /**
   * Loads both resources in parallel and emits loading, then ready or error.
   * This stream replaces useDocuments + useQuota from TanStack Query, but it has no cache:
   * every subscription sends the requests again.
   */
  loadView(): Observable<ViewState> {
    return forkJoin({ documents: this.getDocuments(), quota: this.getQuota() }).pipe(
      map((data): ViewState => ({ status: 'ready', ...data })),
      catchError((error: HttpErrorResponse) =>
        of<ViewState>({ status: 'error', message: messageOf(error) })
      ),
      startWith<ViewState>({ status: 'loading' })
    );
  }
}
