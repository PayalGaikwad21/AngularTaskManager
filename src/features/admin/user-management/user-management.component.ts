import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { Observable } from 'rxjs';
import { UserService } from '../../../services/user.service';
import { User, UserStats } from '../../../models/user.model';
import { TimeAgoPipe } from '../../../pipes/time-ago.pipe';
import { HighlightDirective } from '../../../directives/highlight.directive';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TimeAgoPipe, HighlightDirective],
  template: `
    <div class="user-management-container">
      <div class="page-header">
        <div class="header-content">
          <h1 class="page-title">User Management</h1>
          <p class="page-subtitle">Manage users and monitor system activity</p>
        </div>
      </div>

      <!-- User Stats -->
      <div class="stats-section" *ngIf="userStats$ | async as stats">
        <div class="stat-card" appHighlight="var(--primary-light)">
          <div class="stat-icon">👥</div>
          <div class="stat-content">
            <div class="stat-number">{{ stats.totalUsers }}</div>
            <div class="stat-label">Total Users</div>
          </div>
        </div>

        <div class="stat-card" appHighlight="var(--success-light)">
          <div class="stat-icon">🟢</div>
          <div class="stat-content">
            <div class="stat-number">{{ stats.activeUsers }}</div>
            <div class="stat-label">Active Users</div>
          </div>
        </div>

        <div class="stat-card" appHighlight="var(--warning-light)">
          <div class="stat-icon">🔴</div>
          <div class="stat-content">
            <div class="stat-number">{{ stats.inactiveUsers }}</div>
            <div class="stat-label">Inactive Users</div>
          </div>
        </div>

        <div class="stat-card" appHighlight="var(--accent-light)">
          <div class="stat-icon">📈</div>
          <div class="stat-content">
            <div class="stat-number">{{ stats.userGrowthRate }}%</div>
            <div class="stat-label">Growth Rate</div>
          </div>
        </div>
      </div>

      <!-- Filters -->
      <div class="filters-section">
        <form [formGroup]="filterForm" class="filters-form">
          <div class="filter-group">
            <label class="filter-label">Status</label>
            <select formControlName="status" class="filter-select">
              <option value="">All Users</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">Role</label>
            <select formControlName="role" class="filter-select">
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="user">User</option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">Search</label>
            <input 
              type="text" 
              formControlName="search" 
              class="filter-input"
              placeholder="Search users...">
          </div>

          <button type="button" (click)="clearFilters()" class="btn btn-outline btn-sm">
            Clear Filters
          </button>
        </form>
      </div>

      <!-- Users Table -->
      <div class="users-section">
        <div class="section-header">
          <h3 class="section-title">Users</h3>
          <div class="header-actions">
            <button class="btn btn-primary">
              <span class="btn-icon">➕</span>
              Add User
            </button>
          </div>
        </div>

        <div class="users-table" *ngIf="users$ | async as users">
          <div class="table-header">
            <div class="header-cell">User</div>
            <div class="header-cell">Role</div>
            <div class="header-cell">Status</div>
            <div class="header-cell">Last Login</div>
            <div class="header-cell">Joined</div>
            <div class="header-cell">Actions</div>
          </div>

          <div class="table-body">
            <div 
              *ngFor="let user of filteredUsers" 
              class="table-row"
              appHighlight>
              
              <div class="table-cell user-cell">
                <img [src]="user.avatar" [alt]="user.firstName" class="user-avatar">
                <div class="user-info">
                  <div class="user-name">{{ user.firstName }} {{ user.lastName }}</div>
                  <div class="user-email">{{ user.email }}</div>
                </div>
              </div>

              <div class="table-cell">
                <span class="role-badge" [class.admin]="user.role === 'admin'">
                  {{ user.role | titlecase }}
                </span>
              </div>

              <div class="table-cell">
                <span class="status-badge" [class.active]="user.isActive" [class.inactive]="!user.isActive">
                  {{ user.isActive ? 'Active' : 'Inactive' }}
                </span>
              </div>

              <div class="table-cell">
                <span *ngIf="user.lastLoginAt" class="last-login">
                  {{ user.lastLoginAt | timeAgo }}
                </span>
                <span *ngIf="!user.lastLoginAt" class="never-logged">Never</span>
              </div>

              <div class="table-cell">
                <span class="join-date">{{ user.createdAt | date:'MMM d, y' }}</span>
              </div>

              <div class="table-cell actions-cell">
                <div class="action-buttons">
                  <button 
                    class="action-btn"
                    [class.deactivate]="user.isActive"
                    [class.activate]="!user.isActive"
                    (click)="toggleUserStatus(user)">
                    {{ user.isActive ? 'Deactivate' : 'Activate' }}
                  </button>
                  <button class="action-btn edit">Edit</button>
                  <button class="action-btn delete" *ngIf="user.role !== 'admin'">Delete</button>
                </div>
              </div>
            </div>
          </div>

          <div *ngIf="filteredUsers.length === 0" class="empty-state">
            <div class="empty-icon">👥</div>
            <h3>No users found</h3>
            <p *ngIf="hasActiveFilters">Try adjusting your filters or <a (click)="clearFilters()">clear all filters</a></p>
            <p *ngIf="!hasActiveFilters">No users in the system yet.</p>
          </div>
        </div>

        <!-- Loading State -->
        <div *ngIf="userService.loading$ | async" class="loading-state">
          <div class="loading-spinner"></div>
          <p>Loading users...</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .user-management-container {
      padding: var(--space-6);
      max-width: 1400px;
      margin: 0 auto;
    }
    
    .page-header {
      margin-bottom: var(--space-8);
      padding-bottom: var(--space-6);
      border-bottom: 1px solid var(--gray-200);
    }
    
    .header-content h1 {
      color: var(--gray-900);
      margin-bottom: var(--space-2);
    }
    
    .page-subtitle {
      color: var(--gray-600);
      margin: 0;
    }
    
    .stats-section {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: var(--space-6);
      margin-bottom: var(--space-8);
    }
    
    .stat-card {
      background: var(--white);
      border-radius: var(--radius-xl);
      padding: var(--space-6);
      box-shadow: var(--shadow-md);
      display: flex;
      align-items: center;
      gap: var(--space-4);
      transition: all var(--transition-normal);
    }
    
    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-xl);
    }
    
    .stat-icon {
      font-size: var(--font-size-2xl);
    }
    
    .stat-content {
      text-align: center;
    }
    
    .stat-number {
      font-size: var(--font-size-3xl);
      font-weight: 700;
      color: var(--gray-900);
      margin-bottom: var(--space-1);
    }
    
    .stat-label {
      font-size: var(--font-size-sm);
      color: var(--gray-600);
    }
    
    .filters-section {
      background: var(--white);
      border-radius: var(--radius-xl);
      padding: var(--space-6);
      box-shadow: var(--shadow-md);
      margin-bottom: var(--space-6);
    }
    
    .filters-form {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: var(--space-4);
      align-items: end;
    }
    
    .filter-group {
      display: flex;
      flex-direction: column;
    }
    
    .filter-label {
      font-size: var(--font-size-sm);
      font-weight: 500;
      color: var(--gray-700);
      margin-bottom: var(--space-2);
    }
    
    .filter-select,
    .filter-input {
      padding: var(--space-3);
      border: 1px solid var(--gray-300);
      border-radius: var(--radius-md);
      font-size: var(--font-size-sm);
      transition: all var(--transition-fast);
    }
    
    .filter-select:focus,
    .filter-input:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    
    .users-section {
      background: var(--white);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-md);
      overflow: hidden;
    }
    
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--space-6);
      border-bottom: 1px solid var(--gray-200);
    }
    
    .section-title {
      color: var(--gray-900);
      margin: 0;
    }
    
    .btn-icon {
      margin-right: var(--space-2);
    }
    
    .users-table {
      display: flex;
      flex-direction: column;
    }
    
    .table-header {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr 1fr 1.5fr;
      gap: var(--space-4);
      padding: var(--space-4) var(--space-6);
      background: var(--gray-50);
      border-bottom: 1px solid var(--gray-200);
    }
    
    .header-cell {
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--gray-700);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    
    .table-body {
      display: flex;
      flex-direction: column;
    }
    
    .table-row {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr 1fr 1fr 1.5fr;
      gap: var(--space-4);
      padding: var(--space-4) var(--space-6);
      border-bottom: 1px solid var(--gray-200);
      transition: all var(--transition-fast);
    }
    
    .table-row:hover {
      background: var(--gray-50);
    }
    
    .table-row:last-child {
      border-bottom: none;
    }
    
    .table-cell {
      display: flex;
      align-items: center;
      font-size: var(--font-size-sm);
    }
    
    .user-cell {
      gap: var(--space-3);
    }
    
    .user-avatar {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-full);
      flex-shrink: 0;
    }
    
    .user-info {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }
    
    .user-name {
      font-weight: 600;
      color: var(--gray-900);
    }
    
    .user-email {
      color: var(--gray-600);
      font-size: var(--font-size-xs);
    }
    
    .role-badge {
      padding: var(--space-1) var(--space-3);
      border-radius: var(--radius-full);
      font-size: var(--font-size-xs);
      font-weight: 600;
      background: var(--gray-200);
      color: var(--gray-700);
    }
    
    .role-badge.admin {
      background: var(--error-light);
      color: var(--error-dark);
    }
    
    .status-badge {
      padding: var(--space-1) var(--space-3);
      border-radius: var(--radius-full);
      font-size: var(--font-size-xs);
      font-weight: 600;
    }
    
    .status-badge.active {
      background: var(--success-light);
      color: var(--success-dark);
    }
    
    .status-badge.inactive {
      background: var(--gray-200);
      color: var(--gray-700);
    }
    
    .last-login {
      color: var(--gray-700);
    }
    
    .never-logged {
      color: var(--gray-500);
      font-style: italic;
    }
    
    .join-date {
      color: var(--gray-700);
    }
    
    .actions-cell {
      justify-content: flex-end;
    }
    
    .action-buttons {
      display: flex;
      gap: var(--space-2);
    }
    
    .action-btn {
      padding: var(--space-1) var(--space-3);
      border: 1px solid var(--gray-300);
      border-radius: var(--radius-md);
      font-size: var(--font-size-xs);
      font-weight: 500;
      cursor: pointer;
      transition: all var(--transition-fast);
      background: var(--white);
    }
    
    .action-btn:hover {
      background: var(--gray-100);
    }
    
    .action-btn.activate {
      border-color: var(--success);
      color: var(--success);
    }
    
    .action-btn.activate:hover {
      background: var(--success);
      color: var(--white);
    }
    
    .action-btn.deactivate {
      border-color: var(--warning);
      color: var(--warning);
    }
    
    .action-btn.deactivate:hover {
      background: var(--warning);
      color: var(--white);
    }
    
    .action-btn.edit {
      border-color: var(--primary);
      color: var(--primary);
    }
    
    .action-btn.edit:hover {
      background: var(--primary);
      color: var(--white);
    }
    
    .action-btn.delete {
      border-color: var(--error);
      color: var(--error);
    }
    
    .action-btn.delete:hover {
      background: var(--error);
      color: var(--white);
    }
    
    .empty-state {
      text-align: center;
      padding: var(--space-12) var(--space-6);
      color: var(--gray-600);
    }
    
    .empty-icon {
      font-size: 4rem;
      margin-bottom: var(--space-4);
    }
    
    .empty-state h3 {
      color: var(--gray-900);
      margin-bottom: var(--space-2);
    }
    
    .empty-state a {
      color: var(--primary);
      text-decoration: none;
      cursor: pointer;
    }
    
    .empty-state a:hover {
      text-decoration: underline;
    }
    
    .loading-state {
      text-align: center;
      padding: var(--space-12);
      color: var(--gray-600);
    }
    
    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 3px solid var(--gray-200);
      border-top: 3px solid var(--primary);
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto var(--space-4);
    }
    
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    
    @media (max-width: 768px) {
      .stats-section {
        grid-template-columns: repeat(2, 1fr);
      }
      
      .filters-form {
        grid-template-columns: 1fr;
      }
      
      .table-header,
      .table-row {
        grid-template-columns: 1fr;
        gap: var(--space-2);
      }
      
      .header-cell {
        display: none;
      }
      
      .table-cell {
        padding: var(--space-2) 0;
        border-bottom: 1px solid var(--gray-200);
      }
      
      .table-cell:last-child {
        border-bottom: none;
      }
      
      .user-cell {
        grid-column: 1;
        padding-bottom: var(--space-3);
      }
      
      .actions-cell {
        justify-content: flex-start;
      }
    }
  `]
})
export class UserManagementComponent implements OnInit {
  users$!: Observable<User[]>;
  userStats$!: Observable<UserStats>;
  filterForm: FormGroup;
  filteredUsers: User[] = [];
  allUsers: User[] = [];

  constructor(
    public userService: UserService,
    private fb: FormBuilder
  ) {
    this.filterForm = this.fb.group({
      status: [''],
      role: [''],
      search: ['']
    });
  }

  ngOnInit(): void {
    this.users$ = this.userService.users$;
    this.userStats$ = this.userService.getUserStats();
    
    // Load users
    this.userService.loadUsers();
    
    // Subscribe to users and form changes
    this.users$.subscribe(users => {
      this.allUsers = users;
      this.applyFilters();
    });
    
    this.filterForm.valueChanges.subscribe(() => {
      this.applyFilters();
    });
  }

  applyFilters(): void {
    const filters = this.filterForm.value;
    
    this.filteredUsers = this.allUsers.filter(user => {
      // Status filter
      if (filters.status === 'active' && !user.isActive) return false;
      if (filters.status === 'inactive' && user.isActive) return false;
      
      // Role filter
      if (filters.role && user.role !== filters.role) return false;
      
      // Search filter
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        return user.firstName.toLowerCase().includes(searchTerm) ||
               user.lastName.toLowerCase().includes(searchTerm) ||
               user.email.toLowerCase().includes(searchTerm);
      }
      
      return true;
    });
  }

  clearFilters(): void {
    this.filterForm.reset();
  }

  get hasActiveFilters(): boolean {
    const filters = this.filterForm.value;
    return filters.status || filters.role || filters.search;
  }

  toggleUserStatus(user: User): void {
    const action = user.isActive ? 'deactivate' : 'activate';
    
    if (user.isActive) {
      this.userService.deactivateUser(user.id).subscribe({
        next: () => {
          this.userService.logActivity('deactivate', 'user', user.id, `Deactivated user ${user.firstName} ${user.lastName}`);
        },
        error: (error) => {
          console.error('Failed to deactivate user:', error);
        }
      });
    } else {
      this.userService.activateUser(user.id).subscribe({
        next: () => {
          this.userService.logActivity('activate', 'user', user.id, `Activated user ${user.firstName} ${user.lastName}`);
        },
        error: (error) => {
          console.error('Failed to activate user:', error);
        }
      });
    }
  }
}