import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from './api-config';
import { AuthResponse } from './models';

interface Session {
  token: string;
  name: string;
}

/** Dependency-injected service. In React this role is played by a Zustand store. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = inject(API_URL);
  private readonly session = signal<Session | null>(null);

  readonly token = computed(() => this.session()?.token ?? null);
  readonly userName = computed(() => this.session()?.name ?? '');
  readonly isAuthenticated = computed(() => this.session() !== null);

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/api/auth/login`, { email, password })
      .pipe(tap((response) => this.session.set({ token: response.token, name: response.fullName })));
  }

  logout(): void {
    this.session.set(null);
  }
}
