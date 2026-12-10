import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment.prod';
import { AuthResponse, JwtPayload, LoginRequest, RegisterRequest, Role } from '../models';

const SESSION_STORAGE_KEY = 'moka_session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly authUrl = `${environment.apiUrl}/auth`;

  private readonly sessionSignal = signal<AuthResponse | null>(this.loadSession());

  readonly session = this.sessionSignal.asReadonly();
  readonly isAuthenticated = computed(() => {
    const current = this.sessionSignal();
    return !!current?.token && !this.isTokenExpired(current.token);
  });
  readonly role = computed<Role | null>(() => this.sessionSignal()?.role ?? null);
  readonly isAdmin = computed(() => this.isAuthenticated() && this.sessionSignal()?.role === 'ADMIN');
  readonly username = computed(() => this.sessionSignal()?.username ?? '');

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.authUrl}/login`, payload).pipe(
      tap(response => this.saveSession(response))
    );
  }

  register(payload: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.authUrl}/register`, payload).pipe(
      tap(response => this.saveSession(response))
    );
  }

  getToken(): string | null {
    const current = this.sessionSignal();
    if (!current?.token) return null;

    if (this.isTokenExpired(current.token)) {
      this.logout(false);
      return null;
    }
    return current.token;
  }

  logout(redirectToLogin = true): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
    this.sessionSignal.set(null);

    if (redirectToLogin) {
      this.router.navigate(['/login']);
    }
  }

  private saveSession(session: AuthResponse): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }
    this.sessionSignal.set(session);
  }

  private loadSession(): AuthResponse | null {
    if (typeof localStorage === 'undefined') return null;

    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      if (!raw) return null;

      const parsed = JSON.parse(raw) as AuthResponse;
      if (!parsed.token || this.isTokenExpired(parsed.token)) {
        localStorage.removeItem(SESSION_STORAGE_KEY);
        return null;
      }
      return parsed;
    } catch {
      localStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
  }

  private isTokenExpired(token: string): boolean {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return true;

      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
      const payload = JSON.parse(atob(padded)) as JwtPayload;

      return !payload.exp || Date.now() >= payload.exp * 1000;
    } catch {
      return true;
    }
  }
}
