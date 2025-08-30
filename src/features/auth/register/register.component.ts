import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { LoadingDirective } from '../../../directives/loading.directive';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, LoadingDirective],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <h1 class="auth-title">Create Account</h1>
          <p class="auth-subtitle">Join TaskFlow and start managing your projects</p>
        </div>
        
        <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="auth-form">
          <div class="form-row">
            <div class="form-group">
              <label for="firstName" class="form-label">First Name</label>
              <input
                id="firstName"
                type="text"
                formControlName="firstName"
                class="form-input"
                [class.error]="registerForm.get('firstName')?.invalid && registerForm.get('firstName')?.touched"
                placeholder="Enter your first name">
              <div 
                *ngIf="registerForm.get('firstName')?.invalid && registerForm.get('firstName')?.touched" 
                class="error-message">
                First name is required
              </div>
            </div>
            
            <div class="form-group">
              <label for="lastName" class="form-label">Last Name</label>
              <input
                id="lastName"
                type="text"
                formControlName="lastName"
                class="form-input"
                [class.error]="registerForm.get('lastName')?.invalid && registerForm.get('lastName')?.touched"
                placeholder="Enter your last name">
              <div 
                *ngIf="registerForm.get('lastName')?.invalid && registerForm.get('lastName')?.touched" 
                class="error-message">
                Last name is required
              </div>
            </div>
          </div>
          
          <div class="form-group">
            <label for="email" class="form-label">Email Address</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              class="form-input"
              [class.error]="registerForm.get('email')?.invalid && registerForm.get('email')?.touched"
              placeholder="Enter your email">
            <div 
              *ngIf="registerForm.get('email')?.invalid && registerForm.get('email')?.touched" 
              class="error-message">
              <span *ngIf="registerForm.get('email')?.errors?.['required']">Email is required</span>
              <span *ngIf="registerForm.get('email')?.errors?.['email']">Please enter a valid email</span>
            </div>
          </div>
          
          <div class="form-group">
            <label for="password" class="form-label">Password</label>
            <input
              id="password"
              type="password"
              formControlName="password"
              class="form-input"
              [class.error]="registerForm.get('password')?.invalid && registerForm.get('password')?.touched"
              placeholder="Enter your password">
            <div 
              *ngIf="registerForm.get('password')?.invalid && registerForm.get('password')?.touched" 
              class="error-message">
              <span *ngIf="registerForm.get('password')?.errors?.['required']">Password is required</span>
              <span *ngIf="registerForm.get('password')?.errors?.['minlength']">Password must be at least 8 characters</span>
            </div>
          </div>
          
          <div class="form-group">
            <label for="confirmPassword" class="form-label">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              formControlName="confirmPassword"
              class="form-input"
              [class.error]="registerForm.get('confirmPassword')?.invalid && registerForm.get('confirmPassword')?.touched"
              placeholder="Confirm your password">
            <div 
              *ngIf="registerForm.get('confirmPassword')?.invalid && registerForm.get('confirmPassword')?.touched" 
              class="error-message">
              <span *ngIf="registerForm.get('confirmPassword')?.errors?.['required']">Please confirm your password</span>
              <span *ngIf="registerForm.errors?.['passwordMismatch']">Passwords do not match</span>
            </div>
          </div>
          
          <div class="form-group">
            <label class="checkbox-label">
              <input type="checkbox" formControlName="agreeToTerms">
              <span class="checkmark"></span>
              I agree to the <a href="#" class="terms-link">Terms of Service</a> and <a href="#" class="terms-link">Privacy Policy</a>
            </label>
            <div 
              *ngIf="registerForm.get('agreeToTerms')?.invalid && registerForm.get('agreeToTerms')?.touched" 
              class="error-message">
              You must agree to the terms and conditions
            </div>
          </div>
          
          <button 
            type="submit" 
            class="btn btn-primary btn-full"
            [appLoading]="isLoading"
            loadingText="Creating account..."
            [disabled]="registerForm.invalid || isLoading">
            Create Account
          </button>
          
          <div *ngIf="errorMessage" class="error-alert">
            {{ errorMessage }}
          </div>
        </form>
        
        <div class="auth-footer">
          <p>Already have an account? <a routerLink="/auth/login" class="auth-link">Sign in</a></p>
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
      background: linear-gradient(135deg, var(--secondary), var(--accent));
      padding: var(--space-4);
    }
    
    .auth-card {
      background: var(--white);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-xl);
      padding: var(--space-8);
      width: 100%;
      max-width: 500px;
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
    
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-4);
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
      border-color: var(--secondary);
      box-shadow: 0 0 0 3px rgba(118, 75, 162, 0.1);
    }
    
    .form-input.error {
      border-color: var(--error);
    }
    
    .error-message {
      color: var(--error);
      font-size: var(--font-size-sm);
      margin-top: var(--space-2);
    }
    
    .checkbox-label {
      display: flex;
      align-items: flex-start;
      gap: var(--space-2);
      cursor: pointer;
      font-size: var(--font-size-sm);
      color: var(--gray-600);
      line-height: 1.4;
    }
    
    .checkmark {
      width: 18px;
      height: 18px;
      border: 2px solid var(--gray-300);
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-top: 2px;
      flex-shrink: 0;
    }
    
    input[type="checkbox"]:checked + .checkmark {
      background: var(--secondary);
      border-color: var(--secondary);
    }
    
    input[type="checkbox"]:checked + .checkmark::after {
      content: '✓';
      color: var(--white);
      font-size: var(--font-size-xs);
    }
    
    input[type="checkbox"] {
      display: none;
    }
    
    .terms-link {
      color: var(--secondary);
      text-decoration: none;
    }
    
    .terms-link:hover {
      text-decoration: underline;
    }
    
    .btn-full {
      width: 100%;
      padding: var(--space-4);
      font-size: var(--font-size-base);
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
      color: var(--secondary);
      text-decoration: none;
      font-weight: 500;
    }
    
    .auth-link:hover {
      text-decoration: underline;
    }
    
    @media (max-width: 768px) {
      .form-row {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class RegisterComponent {
  registerForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
      agreeToTerms: [false, [Validators.requiredTrue]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      return { passwordMismatch: true };
    }
    return null;
  }

  onSubmit(): void {
    if (this.registerForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      
      const { firstName, lastName, email, password } = this.registerForm.value;
      
      this.authService.register({ firstName, lastName, email, password }).subscribe({
        next: (response) => {
          this.isLoading = false;
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.message || 'Registration failed. Please try again.';
        }
      });
    }
  }
}