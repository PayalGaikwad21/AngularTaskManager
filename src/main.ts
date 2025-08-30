import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { importProvidersFrom } from '@angular/core';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { routes } from './app.routes';
import { authInterceptor } from './interceptors/auth.interceptor';
import { errorInterceptor } from './interceptors/error.interceptor';
import { HeaderComponent } from './components/layout/header.component';
import { SidebarComponent } from './components/layout/sidebar.component';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, SidebarComponent],
  template: `
    <div class="app-container">
      <app-header 
        *ngIf="authService.isAuthenticated$ | async"
        [user]="authService.currentUser$ | async">
      </app-header>
      
      <div class="main-content" [class.with-sidebar]="authService.isAuthenticated$ | async">
        <app-sidebar 
          *ngIf="authService.isAuthenticated$ | async"
          [user]="authService.currentUser$ | async">
        </app-sidebar>
        
        <main class="content-area" [class.authenticated]="authService.isAuthenticated$ | async">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .app-container {
      min-height: 100vh;
      background: var(--gray-50);
    }
    
    .main-content {
      display: flex;
      min-height: calc(100vh - 64px);
    }
    
    .main-content.with-sidebar {
      padding-top: 64px;
    }
    
    .content-area {
      flex: 1;
      transition: all var(--transition-normal);
    }
    
    .content-area.authenticated {
      margin-left: 280px;
      padding: var(--space-6);
    }
    
    @media (max-width: 768px) {
      .content-area.authenticated {
        margin-left: 0;
        padding: var(--space-4);
      }
    }
  `]
})
export class App {
  constructor(public authService: AuthService) {}
}

bootstrapApplication(App, {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
    importProvidersFrom(BrowserAnimationsModule)
  ]
});