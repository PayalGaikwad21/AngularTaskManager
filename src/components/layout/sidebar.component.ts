import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, NavigationEnd } from '@angular/router';
import { User, UserRole } from '../../models/user.model';
import { filter } from 'rxjs';

interface MenuItem {
  label: string;
  route: string;
  icon: string;
  adminOnly?: boolean;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <aside class="sidebar">
      <nav class="navigation">
        <div class="nav-section">
          <h3 class="nav-title">Main</h3>
          <ul class="nav-list">
            <li *ngFor="let item of mainMenuItems" class="nav-item">
              <a 
                [routerLink]="item.route" 
                class="nav-link"
                [class.active]="isActiveRoute(item.route)"
                *ngIf="!item.adminOnly || isAdmin">
                <span class="nav-icon">{{ item.icon }}</span>
                <span class="nav-label">{{ item.label }}</span>
              </a>
            </li>
          </ul>
        </div>
        
        <div class="nav-section">
          <h3 class="nav-title">Management</h3>
          <ul class="nav-list">
            <li *ngFor="let item of managementMenuItems" class="nav-item">
              <a 
                [routerLink]="item.route" 
                class="nav-link"
                [class.active]="isActiveRoute(item.route)"
                *ngIf="!item.adminOnly || isAdmin">
                <span class="nav-icon">{{ item.icon }}</span>
                <span class="nav-label">{{ item.label }}</span>
              </a>
            </li>
          </ul>
        </div>
        
        <div class="nav-section" *ngIf="isAdmin">
          <h3 class="nav-title">Administration</h3>
          <ul class="nav-list">
            <li *ngFor="let item of adminMenuItems" class="nav-item">
              <a 
                [routerLink]="item.route" 
                class="nav-link"
                [class.active]="isActiveRoute(item.route)">
                <span class="nav-icon">{{ item.icon }}</span>
                <span class="nav-label">{{ item.label }}</span>
              </a>
            </li>
          </ul>
        </div>
      </nav>
      
      <div class="sidebar-footer">
        <div class="user-info">
          <img [src]="user?.avatar" [alt]="user?.firstName" class="user-avatar-small">
          <div class="user-details">
            <p class="user-name-small">{{ user?.firstName }} {{ user?.lastName }}</p>
            <p class="user-role">{{ user?.role | titlecase }}</p>
          </div>
        </div>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      position: fixed;
      left: 0;
      top: 64px;
      width: 280px;
      height: calc(100vh - 64px);
      background: var(--white);
      border-right: 1px solid var(--gray-200);
      display: flex;
      flex-direction: column;
      z-index: 100;
      overflow-y: auto;
    }
    
    .navigation {
      flex: 1;
      padding: var(--space-6) 0;
    }
    
    .nav-section {
      margin-bottom: var(--space-8);
    }
    
    .nav-title {
      color: var(--gray-500);
      font-size: var(--font-size-sm);
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin: 0 var(--space-6) var(--space-4);
    }
    
    .nav-list {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    
    .nav-item {
      margin-bottom: var(--space-1);
    }
    
    .nav-link {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-3) var(--space-6);
      color: var(--gray-700);
      text-decoration: none;
      transition: all var(--transition-fast);
      position: relative;
    }
    
    .nav-link:hover {
      background: var(--gray-100);
      color: var(--primary);
    }
    
    .nav-link.active {
      background: linear-gradient(135deg, var(--primary-light), var(--primary));
      color: var(--white);
    }
    
    .nav-link.active::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 4px;
      background: var(--accent);
    }
    
    .nav-icon {
      font-size: var(--font-size-lg);
    }
    
    .nav-label {
      font-weight: 500;
    }
    
    .sidebar-footer {
      padding: var(--space-4) var(--space-6);
      border-top: 1px solid var(--gray-200);
      background: var(--gray-50);
    }
    
    .user-info {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }
    
    .user-avatar-small {
      width: 32px;
      height: 32px;
      border-radius: var(--radius-full);
      border: 2px solid var(--primary-light);
    }
    
    .user-details {
      flex: 1;
      min-width: 0;
    }
    
    .user-name-small {
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--gray-900);
      margin: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    
    .user-role {
      font-size: var(--font-size-xs);
      color: var(--gray-600);
      margin: 0;
    }
    
    @media (max-width: 768px) {
      .sidebar {
        transform: translateX(-100%);
        transition: transform var(--transition-normal);
      }
      
      .sidebar.open {
        transform: translateX(0);
      }
    }
  `]
})
export class SidebarComponent {
  @Input() user: User | null = null;
  currentRoute = '';

  mainMenuItems: MenuItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: '📊' },
    { label: 'My Tasks', route: '/tasks', icon: '✓' },
    { label: 'Projects', route: '/projects', icon: '📁' }
  ];

  managementMenuItems: MenuItem[] = [
    { label: 'Create Task', route: '/tasks/create', icon: '➕' },
    { label: 'Create Project', route: '/projects/create', icon: '🆕' },
    { label: 'Reports', route: '/reports', icon: '📈' }
  ];

  adminMenuItems: MenuItem[] = [
    { label: 'User Management', route: '/admin/users', icon: '👥' },
    { label: 'System Analytics', route: '/admin/analytics', icon: '📊' },
    { label: 'Activity Logs', route: '/admin/logs', icon: '📋' },
    { label: 'Settings', route: '/admin/settings', icon: '⚙️' }
  ];

  constructor(private router: Router) {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.currentRoute = event.url;
    });
  }

  get isAdmin(): boolean {
    return this.user?.role === UserRole.ADMIN;
  }

  isActiveRoute(route: string): boolean {
    return this.currentRoute.startsWith(route);
  }
}