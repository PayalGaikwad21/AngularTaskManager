import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, map, catchError, throwError } from 'rxjs';
import { User, LoginCredentials, RegisterData, AuthResponse, UserRole } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = 'https://jsonplaceholder.typicode.com'; // Mock API
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  private tokenSubject = new BehaviorSubject<string | null>(null);

  public currentUser$ = this.currentUserSubject.asObservable();
  public token$ = this.tokenSubject.asObservable();
  public isAuthenticated$ = this.currentUser$.pipe(map(user => !!user));

  constructor(private http: HttpClient) {
    this.loadStoredAuth();
  }

  private loadStoredAuth(): void {
    const storedUser = localStorage.getItem('currentUser');
    const storedToken = localStorage.getItem('authToken');

    if (storedUser && storedToken) {
      const user = JSON.parse(storedUser);
      this.currentUserSubject.next(user);
      this.tokenSubject.next(storedToken);
    }
  }

  login(credentials: LoginCredentials): Observable<AuthResponse> {
    // Mock authentication - in real app, this would call your API
    return this.mockLogin(credentials).pipe(
      tap(response => {
        this.setAuthData(response);
      }),
      catchError(error => {
        console.error('Login failed:', error);
        return throwError(() => error);
      })
    );
  }

  register(userData: RegisterData): Observable<AuthResponse> {
    // Mock registration
    return this.mockRegister(userData).pipe(
      tap(response => {
        this.setAuthData(response);
      }),
      catchError(error => {
        console.error('Registration failed:', error);
        return throwError(() => error);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('authToken');
    localStorage.removeItem('refreshToken');
    
    this.currentUserSubject.next(null);
    this.tokenSubject.next(null);
  }

  refreshToken(): Observable<AuthResponse> {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    // Mock refresh token
    return this.mockRefreshToken(refreshToken).pipe(
      tap(response => {
        this.setAuthData(response);
      })
    );
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  getCurrentToken(): string | null {
    return this.tokenSubject.value;
  }

  hasRole(role: UserRole): boolean {
    const user = this.getCurrentUser();
    return user?.role === role;
  }

  isAdmin(): boolean {
    return this.hasRole(UserRole.ADMIN);
  }

  isUser(): boolean {
    return this.hasRole(UserRole.USER);
  }

  private setAuthData(response: AuthResponse): void {
    localStorage.setItem('currentUser', JSON.stringify(response.user));
    localStorage.setItem('authToken', response.token);
    localStorage.setItem('refreshToken', response.refreshToken);

    this.currentUserSubject.next(response.user);
    this.tokenSubject.next(response.token);
  }

  // Mock API methods - replace with real API calls
  private mockLogin(credentials: LoginCredentials): Observable<AuthResponse> {
    return new Observable(observer => {
      setTimeout(() => {
        // Mock authentication logic
        const isAdmin = credentials.email === 'admin@taskmanager.com';
        const isValidUser = credentials.email === 'user@taskmanager.com' || isAdmin;
        const isValidPassword = credentials.password === 'password123';

        if (isValidUser && isValidPassword) {
          const user: User = {
            id: isAdmin ? 'admin-1' : 'user-1',
            email: credentials.email,
            firstName: isAdmin ? 'Admin' : 'John',
            lastName: isAdmin ? 'User' : 'Doe',
            role: isAdmin ? UserRole.ADMIN : UserRole.USER,
            avatar: `https://ui-avatars.com/api/?name=${isAdmin ? 'Admin User' : 'John Doe'}&background=667eea&color=fff`,
            isActive: true,
            lastLoginAt: new Date(),
            createdAt: new Date('2024-01-01'),
            updatedAt: new Date()
          };

          const response: AuthResponse = {
            user,
            token: `mock-jwt-token-${user.id}`,
            refreshToken: `mock-refresh-token-${user.id}`,
            expiresIn: 3600
          };

          observer.next(response);
          observer.complete();
        } else {
          observer.error({ message: 'Invalid credentials' });
        }
      }, 1000); // Simulate network delay
    });
  }

  private mockRegister(userData: RegisterData): Observable<AuthResponse> {
    return new Observable(observer => {
      setTimeout(() => {
        const user: User = {
          id: `user-${Date.now()}`,
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          role: userData.role || UserRole.USER,
          avatar: `https://ui-avatars.com/api/?name=${userData.firstName} ${userData.lastName}&background=667eea&color=fff`,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        };

        const response: AuthResponse = {
          user,
          token: `mock-jwt-token-${user.id}`,
          refreshToken: `mock-refresh-token-${user.id}`,
          expiresIn: 3600
        };

        observer.next(response);
        observer.complete();
      }, 1000);
    });
  }

  private mockRefreshToken(refreshToken: string): Observable<AuthResponse> {
    return new Observable(observer => {
      setTimeout(() => {
        const currentUser = this.getCurrentUser();
        if (currentUser) {
          const response: AuthResponse = {
            user: currentUser,
            token: `refreshed-mock-jwt-token-${currentUser.id}`,
            refreshToken: `refreshed-mock-refresh-token-${currentUser.id}`,
            expiresIn: 3600
          };

          observer.next(response);
          observer.complete();
        } else {
          observer.error({ message: 'Invalid refresh token' });
        }
      }, 500);
    });
  }
}