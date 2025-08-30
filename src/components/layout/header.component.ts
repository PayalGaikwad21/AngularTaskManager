import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { User } from '../../models/user.model';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="header">
      <div class="header-content">
        <div class="logo-section">
          <h1 class="logo">TaskFlow</h1>
        </div>
        
        <div class="header-actions">
          <div class="notifications">
            <button class="notification-btn">
              <span class="notification-icon">🔔</span>
              <span class="notification-badge">3</span>
            </button>
          </div>
          
          <div class="user-menu" (click)="toggleUserMenu()">
            <img [src]="user?.avatar" [alt]="user?.firstName" class="user-avatar">
            <span class="user-name">{{ user?.firstName }} {{ user?.lastName }}</span>
            <span class="dropdown-arrow">▼</span>
            
            <div class="user-dropdown" [class.show]="showUserMenu">
              <a routerLink="/profile" class="dropdown-item">
                <span class="item-icon">👤</span>
                Profile
              </a>
              <a routerLink="/settings" class="dropdown-item">
                <span class="item-icon">⚙️</span>
                Settings
              </a>
              <div class="dropdown-divider"></div>
              <button class="dropdown-item logout-btn" (click)="logout()">
                <span class="item-icon">🚪</span>
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    .header {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 64px;
      background: linear-gradient(135deg, var(--primary), var(--primary-dark));
      color: var(--white);
      box-shadow: var(--shadow-lg);
      z-index: 1000;
    }
    
    .header-content {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 100%;
      padding: 0 var(--space-6);
    }
    
    .logo {
      font-size: var(--font-size-2xl);
      font-weight: 700;
      margin: 0;
      background: linear-gradient(45deg, var(--white), var(--accent-light));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .header-actions {
      display: flex;
      align-items: center;
      gap: var(--space-4);
    }
    
    .notification-btn {
      position: relative;
      background: transparent;
      border: none;
      color: var(--white);
      cursor: pointer;
      padding: var(--space-2);
      border-radius: var(--radius-md);
      transition: all var(--transition-fast);
    }
    
    .notification-btn:hover {
      background: rgba(255, 255, 255, 0.1);
    }
    
    .notification-icon {
      font-size: var(--font-size-lg);
    }
    
    .notification-badge {
      position: absolute;
      top: 0;
      right: 0;
      background: var(--error);
      color: var(--white);
      border-radius: var(--radius-full);
      padding: 2px 6px;
      font-size: var(--font-size-xs);
      font-weight: 600;
      min-width: 18px;
      text-align: center;
    }
    
    .user-menu {
      position: relative;
      display: flex;
      align-items: center;
      gap: var(--space-3);
      cursor: pointer;
      padding: var(--space-2) var(--space-3);
      border-radius: var(--radius-lg);
      transition: all var(--transition-fast);
    }
    
    .user-menu:hover {
      background: rgba(255, 255, 255, 0.1);
    }
    
    .user-avatar {
      width: 36px;
      height: 36px;
      border-radius: var(--radius-full);
      border: 2px solid rgba(255, 255, 255, 0.2);
    }
    
    .user-name {
      font-weight: 500;
    }
    
    .dropdown-arrow {
      font-size: var(--font-size-xs);
      transition: transform var(--transition-fast);
    }
    
    .user-menu:hover .dropdown-arrow {
      transform: rotate(180deg);
    }
    
    .user-dropdown {
      position: absolute;
      top: 100%;
      right: 0;
      background: var(--white);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-xl);
      min-width: 200px;
      opacity: 0;
      visibility: hidden;
      transform: translateY(-10px);
      transition: all var(--transition-fast);
      z-index: 1001;
    }
    
    .user-dropdown.show {
      opacity: 1;
      visibility: visible;
      transform: translateY(0);
    }
    
    .dropdown-item {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-3) var(--space-4);
      color: var(--gray-700);
      text-decoration: none;
      transition: all var(--transition-fast);
      border: none;
      background: none;
      width: 100%;
      text-align: left;
      cursor: pointer;
      font-size: var(--font-size-sm);
    }
    
    .dropdown-item:hover {
      background: var(--gray-100);
    }
    
    .dropdown-item:first-child {
      border-radius: var(--radius-lg) var(--radius-lg) 0 0;
    }
    
    .logout-btn {
      color: var(--error);
      border-radius: 0 0 var(--radius-lg) var(--radius-lg);
    }
    
    .logout-btn:hover {
      background: var(--error-light);
      color: var(--white);
    }
    
    .dropdown-divider {
      height: 1px;
      background: var(--gray-200);
      margin: var(--space-2) 0;
    }
    
    .item-icon {
      font-size: var(--font-size-base);
    }
    
    @media (max-width: 768px) {
      .header-content {
        padding: 0 var(--space-4);
      }
      
      .user-name {
        display: none;
      }
    }
  `]
})
export class HeaderComponent {
  @Input() user: User | null = null;
  showUserMenu = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/auth/login']);
  }
}