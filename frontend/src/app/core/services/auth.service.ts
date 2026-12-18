import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import {
  BehaviorSubject,
  Observable,
  finalize,
  of,
  tap
} from 'rxjs';

import {
  LoginRequest,
  RegisterRequest,
  AuthUser,
  LoginData,
  ApiResponse
} from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);

  private readonly apiUrl = 'http://localhost:3000/api/auth';

  private readonly TOKEN_KEY = 'authToken';
  private readonly USER_KEY = 'currentUser';

  // Initialize authentication state from sessionStorage
  private currentUserSubject = new BehaviorSubject<AuthUser | null>(
    this.getStoredUser()
  );

  // Observable for components
  currentUser$ = this.currentUserSubject.asObservable();

  // REGISTER
  register(data: RegisterRequest): Observable<ApiResponse<AuthUser>> {

    return this.http.post<ApiResponse<AuthUser>>(
      `${this.apiUrl}/register`,
      data
    );

  }

  // LOGIN
  login(data: LoginRequest): Observable<ApiResponse<LoginData>> {

    return this.http.post<ApiResponse<LoginData>>(
      `${this.apiUrl}/login`,
      data
    ).pipe(

      tap(response => {

        if (response.success && response.data.token) {

          sessionStorage.setItem(
            this.TOKEN_KEY,
            response.data.token
          );

          sessionStorage.setItem(
            this.USER_KEY,
            JSON.stringify(response.data.user)
          );

          this.currentUserSubject.next(response.data.user);

        }

      })

    );

  }

  // GET PROFILE
  getProfile(): Observable<ApiResponse<AuthUser>> {

    return this.http.get<ApiResponse<AuthUser>>(
      `${this.apiUrl}/profile`
    ).pipe(

      tap(response => {

        if (response.success) {

          sessionStorage.setItem(
            this.USER_KEY,
            JSON.stringify(response.data)
          );

          this.currentUserSubject.next(response.data);

        }

      })

    );

  }

  // LOGOUT
  logout(): Observable<ApiResponse<null>> {

    return this.http.post<ApiResponse<null>>(
      `${this.apiUrl}/logout`,
      {}
    ).pipe(

      // Always clear local authentication, even if API fails
      finalize(() => {
        this.clearAuthData();
      })

    );

  }

  // GET TOKEN
  getToken(): string | null {

    return sessionStorage.getItem(this.TOKEN_KEY);

  }

  // CHECK AUTHENTICATION
  isAuthenticated(): boolean {

    return !!this.getToken();

  }

  // GET STORED USER
  private getStoredUser(): AuthUser | null {

    const user = sessionStorage.getItem(this.USER_KEY);

    if (!user) {
      return null;
    }

    try {
      return JSON.parse(user) as AuthUser;
    } catch {
      return null;
    }

  }

  // CLEAR AUTHENTICATION DATA
  private clearAuthData(): void {

    sessionStorage.removeItem(this.TOKEN_KEY);
    sessionStorage.removeItem(this.USER_KEY);

    this.currentUserSubject.next(null);

  }

}