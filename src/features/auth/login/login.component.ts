import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { LoadingDirective } from '../../../directives/loading.directive';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, LoadingDirective],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <h1 class="auth-title">Welcome Back</h1>
          <p class="auth-subtitle">Sign in to your TaskFlow account</p>
        </div>
        
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="auth-form">
          <div class="form-group">
            <label for="email" class="form-label">Email Address</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              class="form-input"
              [class.error]="loginForm.get('email')?.invalid && loginForm.get('email')?.touched"
              placeholder="Enter your email">
            <div 
              *ngIf="loginForm.get('email')?.invalid && loginForm.get('email')?.touched" 
              class="error-message">
              <span *ngIf="loginForm.get('email')?.errors?.['required']">Email is required</span>
              <span *ngIf="loginForm.get('email')?.errors?.['email']">Please enter a valid email</span>
            </div>
          </div>
          
          <div class="form-group">
            <label for="password" class="form-label">Password</label>
            <input
              id="password"
              type="password"
              formControlName="password"
              class="form-input"
              [class.error]="loginForm.get('password')?.invalid && loginForm.get('password')?.touched"
              placeholder="Enter your password">
            <div 
              *ngIf="loginForm.get('password')?.invalid && loginForm.get('password')?.touched" 
              class="error-message">
              <span *ngIf="loginForm.get('password')?.errors?.['required']">Password is required</span>
              <span *ngIf="loginForm.get('password')?.errors?.['minlength']">Password must be at least 6 characters</span>
            </div>
          </div>
          
          <div class="form-options">
            <label class="checkbox-label">
              <input type="checkbox" formControlName="rememberMe">
              <span class="checkmark"></span>
              Remember me
            </label>
            <a href="#" class="forgot-link">Forgot password?</a>
          </div>
          
          <button 
            type="submit" 
            class="btn btn-primary btn-full"
            [appLoading]="isLoading"
            loadingText="Signing in..."
            [disabled]="loginForm.invalid || isLoading">
            Sign In
          </button>
          
          <div class="demo-credentials" *ngIf="!isLoading">
            <h4>Demo Credentials:</h4>
            <div class="demo-buttons">
              <button type="button" class="btn btn-outline btn-sm" (click)="fillAdminCredentials()">
                Admin Demo
              </button>
              <button type="button" class="btn btn-outline btn-sm" (click)="fillUserCredentials()">
                User Demo
              </button>
            </div>
          </div>
          
          <div *ngIf="errorMessage" class="error-alert">
            {{ errorMessage }}
          </div>
        </form>
        
        <div class="auth-footer">
          <p>Don't have an account? <a routerLink="/auth/register" class="auth-link">Sign up</a></p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      padding: var(--space-4);
    }
    
    .auth-card {
      background: var(--white);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-xl);
      padding: var(--space-8);
      width: 100%;
      max-width: 400px;
      animation: fadeIn var(--transition-normal) ease-out;
    }
    
    .auth-header {
      text-align: center;
      margin-bottom: var(--space-8);
    }
    
    .auth-title {
      color: var(--gray-900);
      margin-bottom: var(--space-2);
    }
    
    .auth-subtitle {
      color: var(--gray-600);
      margin: 0;
    }
    
    .auth-form {
      margin-bottom: var(--space-6);
    }
    
    .form-group {
      margin-bottom: var(--space-6);
    }
    
    .form-label {
      display: block;
      font-weight: 500;
      color: var(--gray-700);
      margin-bottom: var(--space-2);
    }
    
    .form-input {
      width: 100%;
      padding: var(--space-4);
      border: 2px solid var(--gray-300);
      border-radius: var(--radius-lg);
      font-size: var(--font-size-base);
      transition: all var(--transition-fast);
    }
    
    .form-input:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    
    .form-input.error {
      border-color: var(--error);
    }
    
    .error-message {
      color: var(--error);
      font-size: var(--font-size-sm);
      margin-top: var(--space-2);
    }
    
    .form-options {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--space-6);
    }
    
    .checkbox-label {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      cursor: pointer;
      font-size: var(--font-size-sm);
      color: var(--gray-600);
    }
    
    .checkmark {
      width: 18px;
      height: 18px;
      border: 2px solid var(--gray-300);
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    input[type="checkbox"]:checked + .checkmark {
      background: var(--primary);
      border-color: var(--primary);
    }
    
    input[type="checkbox"]:checked + .checkmark::after {
      content: '✓';
      color: var(--white);
      font-size: var(--font-size-xs);
    }
    
    input[type="checkbox"] {
      display: none;
    }
    
    .forgot-link {
      color: var(--primary);
      font-size: var(--font-size-sm);
      text-decoration: none;
    }
    
    .forgot-link:hover {
      text-decoration: underline;
    }
    
    .btn-full {
      width: 100%;
      padding: var(--space-4);
      font-size: var(--font-size-base);
    }
    
    .demo-credentials {
      background: var(--gray-100);
      border-radius: var(--radius-lg);
      padding: var(--space-4);
      margin: var(--space-4) 0;
      text-align: center;
    }
    
    .demo-credentials h4 {
      color: var(--gray-700);
      font-size: var(--font-size-sm);
      margin-bottom: var(--space-3);
    }
    
    .demo-buttons {
      display: flex;
      gap: var(--space-2);
      justify-content: center;
    }
    
    .error-alert {
      background: var(--error-light);
      color: var(--error-dark);
      padding: var(--space-3);
      border-radius: var(--radius-md);
      margin-top: var(--space-4);
      text-align: center;
      font-size: var(--font-size-sm);
    }
    
    .auth-footer {
      text-align: center;
      color: var(--gray-600);
      font-size: var(--font-size-sm);
    }
    
    .auth-link {
      color: var(--primary);
      text-decoration: none;
      font-weight: 500;
    }
    
    .auth-link:hover {
      text-decoration: underline;
    }
  `]
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });
  }

  ngOnInit(): void {
    // Redirect if already authenticated
    this.authService.isAuthenticated$.subscribe(isAuth => {
      if (isAuth) {
        this.router.navigate(['/dashboard']);
      }
    });
  }

  onSubmit(): void {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      
      const { email, password } = this.loginForm.value;
      
      this.authService.login({ email, password }).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.message || 'Login failed. Please try again.';
        }
      });
    }
  }

  fillAdminCredentials(): void {
    this.loginForm.patchValue({
      email: 'admin@taskmanager.com',
      password: 'password123'
    });
  }

  fillUserCredentials(): void {
    this.loginForm.patchValue({
      email: 'user@taskmanager.com',
      password: 'password123'
    });
  }
}