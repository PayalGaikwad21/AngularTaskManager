import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { Observable } from 'rxjs';
import { UserService } from '../../../services/user.service';
import { UserActivity } from '../../../models/user.model';
import { TimeAgoPipe } from '../../../pipes/time-ago.pipe';
import { HighlightDirective } from '../../../directives/highlight.directive';

@Component({
  selector: 'app-activity-logs',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TimeAgoPipe, HighlightDirective],
  template: `
    <div class="activity-logs-container">
      <div class="page-header">
        <div class="header-content">
          <h1 class="page-title">Activity Logs</h1>
          <p class="page-subtitle">Monitor system activity and user actions</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-outline">
            <span class="btn-icon">📥</span>
            Export Logs
          </button>
        </div>
      </div>

      <!-- Filters -->
      <div class="filters-section">
        <form [formGroup]="filterForm" class="filters-form">
          <div class="filter-group">
            <label class="filter-label">Action Type</label>
            <select formControlName="action" class="filter-select">
              <option value="">All Actions</option>
              <option value="login">Login</option>
              <option value="logout">Logout</option>
              <option value="create">Create</option>
              <option value="update">Update</option>
              <option value="delete">Delete</option>
              <option value="complete">Complete</option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">Resource Type</label>
            <select formControlName="resourceType" class="filter-select">
              <option value="">All Resources</option>
              <option value="session">Session</option>
              <option value="task">Task</option>
              <option value="project">Project</option>
              <option value="user">User</option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">Date Range</label>
            <select formControlName="dateRange" class="filter-select">
              <option value="">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">Search</label>
            <input 
              type="text" 
              formControlName="search" 
              class="filter-input"
              placeholder="Search activities...">
          </div>

          <button type="button" (click)="clearFilters()" class="btn btn-outline btn-sm">
            Clear Filters
          </button>
        </form>
      </div>

      <!-- Activity Stats -->
      <div class="stats-section">
        <div class="stat-card" appHighlight="var(--primary-light)">
          <div class="stat-icon">📊</div>
          <div class="stat-content">
            <div class="stat-number">{{ getTotalActivities() }}</div>
            <div class="stat-label">Total Activities</div>
          </div>
        </div>

        <div class="stat-card" appHighlight="var(--success-light)">
          <div class="stat-icon">🔐</div>
          <div class="stat-content">
            <div class="stat-number">{{ getLoginCount() }}</div>
            <div class="stat-label">Login Sessions</div>
          </div>
        </div>

        <div class="stat-card" appHighlight="var(--warning-light)">
          <div class="stat-icon">✏️</div>
          <div class="stat-content">
            <div class="stat-number">{{ getActionCount('create') + getActionCount('update') }}</div>
            <div class="stat-label">Modifications</div>
          </div>
        </div>

        <div class="stat-card" appHighlight="var(--accent-light)">
          <div class="stat-icon">⏰</div>
          <div class="stat-content">
            <div class="stat-number">{{ getTodayActivities() }}</div>
            <div class="stat-label">Today's Activities</div>
          </div>
        </div>
      </div>

      <!-- Activity Timeline -->
      <div class="timeline-section">
        <div class="section-header">
          <h3 class="section-title">Activity Timeline</h3>
          <div class="timeline-controls">
            <button class="btn btn-outline btn-sm" (click)="refreshLogs()">
              <span class="btn-icon">🔄</span>
              Refresh
            </button>
          </div>
        </div>

        <div class="timeline-container" *ngIf="activities$ | async as activities">
          <div class="timeline">
            <div 
              *ngFor="let activity of filteredActivities" 
              class="timeline-item"
              appHighlight>
              
              <div class="timeline-marker" [class]="getActivityClass(activity.action)">
                <span class="activity-icon">{{ getActivityIcon(activity.action) }}</span>
              </div>

              <div class="timeline-content">
                <div class="activity-header">
                  <h4 class="activity-title">{{ activity.description }}</h4>
                  <span class="activity-time">{{ activity.timestamp | timeAgo }}</span>
                </div>

                <div class="activity-details">
                  <div class="detail-item">
                    <span class="detail-label">Action:</span>
                    <span class="detail-value action-badge" [class]="getActivityClass(activity.action)">
                      {{ activity.action | titlecase }}
                    </span>
                  </div>
                  
                  <div class="detail-item">
                    <span class="detail-label">Resource:</span>
                    <span class="detail-value">{{ activity.resourceType | titlecase }}</span>
                  </div>
                  
                  <div class="detail-item" *ngIf="activity.ipAddress">
                    <span class="detail-label">IP Address:</span>
                    <span class="detail-value">{{ activity.ipAddress }}</span>
                  </div>
                </div>

                <div class="activity-meta">
                  <span class="meta-item">
                    <span class="meta-icon">🆔</span>
                    ID: {{ activity.resourceId }}
                  </span>
                  <span class="meta-item">
                    <span class="meta-icon">📅</span>
                    {{ activity.timestamp | date:'MMM d, y h:mm a' }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div *ngIf="filteredActivities.length === 0" class="empty-state">
            <div class="empty-icon">📋</div>
            <h3>No activities found</h3>
            <p *ngIf="hasActiveFilters">Try adjusting your filters or <a (click)="clearFilters()">clear all filters</a></p>
            <p *ngIf="!hasActiveFilters">No activities recorded yet.</p>
          </div>
        </div>

        <!-- Loading State -->
        <div *ngIf="userService.loading$ | async" class="loading-state">
          <div class="loading-spinner"></div>
          <p>Loading activity logs...</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .activity-logs-container {
      padding: var(--space-6);
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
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
    
    .btn-icon {
      margin-right: var(--space-2);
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
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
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
    
    .timeline-section {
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
      background: var(--gray-50);
    }
    
    .section-title {
      color: var(--gray-900);
      margin: 0;
    }
    
    .timeline-container {
      padding: var(--space-6);
    }
    
    .timeline {
      position: relative;
    }
    
    .timeline::before {
      content: '';
      position: absolute;
      left: 20px;
      top: 0;
      bottom: 0;
      width: 2px;
      background: var(--gray-200);
    }
    
    .timeline-item {
      position: relative;
      padding-left: var(--space-16);
      margin-bottom: var(--space-8);
      transition: all var(--transition-fast);
    }
    
    .timeline-item:last-child {
      margin-bottom: 0;
    }
    
    .timeline-marker {
      position: absolute;
      left: 0;
      top: 0;
      width: 40px;
      height: 40px;
      border-radius: var(--radius-full);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: var(--font-size-base);
      border: 3px solid var(--white);
      box-shadow: var(--shadow-md);
    }
    
    .timeline-marker.login { background: var(--success); }
    .timeline-marker.logout { background: var(--gray-500); }
    .timeline-marker.create { background: var(--primary); }
    .timeline-marker.update { background: var(--warning); }
    .timeline-marker.delete { background: var(--error); }
    .timeline-marker.complete { background: var(--accent); }
    .timeline-marker.default { background: var(--gray-400); }
    
    .activity-icon {
      color: var(--white);
    }
    
    .timeline-content {
      background: var(--gray-50);
      border-radius: var(--radius-lg);
      padding: var(--space-6);
      transition: all var(--transition-fast);
    }
    
    .timeline-item:hover .timeline-content {
      background: var(--gray-100);
    }
    
    .activity-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-4);
    }
    
    .activity-title {
      color: var(--gray-900);
      font-size: var(--font-size-lg);
      margin: 0;
    }
    
    .activity-time {
      font-size: var(--font-size-sm);
      color: var(--gray-600);
      font-weight: 500;
    }
    
    .activity-details {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: var(--space-4);
      margin-bottom: var(--space-4);
    }
    
    .detail-item {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }
    
    .detail-label {
      font-size: var(--font-size-sm);
      color: var(--gray-600);
      font-weight: 500;
    }
    
    .detail-value {
      font-size: var(--font-size-sm);
      color: var(--gray-900);
    }
    
    .action-badge {
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
      font-size: var(--font-size-xs);
      font-weight: 600;
      color: var(--white);
    }
    
    .action-badge.login { background: var(--success); }
    .action-badge.logout { background: var(--gray-500); }
    .action-badge.create { background: var(--primary); }
    .action-badge.update { background: var(--warning); }
    .action-badge.delete { background: var(--error); }
    .action-badge.complete { background: var(--accent); }
    .action-badge.default { background: var(--gray-400); }
    
    .activity-meta {
      display: flex;
      gap: var(--space-4);
      padding-top: var(--space-3);
      border-top: 1px solid var(--gray-200);
    }
    
    .meta-item {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      font-size: var(--font-size-xs);
      color: var(--gray-600);
    }
    
    .meta-icon {
      font-size: var(--font-size-xs);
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
      .page-header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-4);
      }
      
      .stats-section {
        grid-template-columns: repeat(2, 1fr);
      }
      
      .filters-form {
        grid-template-columns: 1fr;
      }
      
      .activity-details {
        grid-template-columns: 1fr;
      }
      
      .activity-meta {
        flex-direction: column;
        gap: var(--space-2);
      }
    }
  `]
})
export class ActivityLogsComponent implements OnInit {
  activities$!: Observable<UserActivity[]>;
  filterForm: FormGroup;
  filteredActivities: UserActivity[] = [];
  allActivities: UserActivity[] = [];

  constructor(
    public userService: UserService,
    private fb: FormBuilder
  ) {
    this.filterForm = this.fb.group({
      action: [''],
      resourceType: [''],
      dateRange: [''],
      search: ['']
    });
  }

  ngOnInit(): void {
    this.activities$ = this.userService.activities$;
    
    // Load activities
    this.userService.getUserActivities();
    
    // Subscribe to activities and form changes
    this.activities$.subscribe(activities => {
      this.allActivities = activities;
      this.applyFilters();
    });
    
    this.filterForm.valueChanges.subscribe(() => {
      this.applyFilters();
    });
  }

  applyFilters(): void {
    const filters = this.filterForm.value;
    
    this.filteredActivities = this.allActivities.filter(activity => {
      // Action filter
      if (filters.action && activity.action !== filters.action) {
        return false;
      }
      
      // Resource type filter
      if (filters.resourceType && activity.resourceType !== filters.resourceType) {
        return false;
      }
      
      // Date range filter
      if (filters.dateRange) {
        const now = new Date();
        const activityDate = new Date(activity.timestamp);
        
        switch (filters.dateRange) {
          case 'today':
            if (activityDate.toDateString() !== now.toDateString()) return false;
            break;
          case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            if (activityDate < weekAgo) return false;
            break;
          case 'month':
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            if (activityDate < monthAgo) return false;
            break;
        }
      }
      
      // Search filter
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        return activity.description.toLowerCase().includes(searchTerm) ||
               activity.action.toLowerCase().includes(searchTerm) ||
               activity.resourceType.toLowerCase().includes(searchTerm);
      }
      
      return true;
    });
  }

  clearFilters(): void {
    this.filterForm.reset();
  }

  get hasActiveFilters(): boolean {
    const filters = this.filterForm.value;
    return filters.action || filters.resourceType || filters.dateRange || filters.search;
  }

  refreshLogs(): void {
    this.userService.getUserActivities();
  }

  getTotalActivities(): number {
    return this.allActivities.length;
  }

  getLoginCount(): number {
    return this.allActivities.filter(a => a.action === 'login').length;
  }

  getActionCount(action: string): number {
    return this.allActivities.filter(a => a.action === action).length;
  }

  getTodayActivities(): number {
    const today = new Date().toDateString();
    return this.allActivities.filter(a => new Date(a.timestamp).toDateString() === today).length;
  }

  getActivityClass(action: string): string {
    switch (action) {
      case 'login': return 'login';
      case 'logout': return 'logout';
      case 'create': return 'create';
      case 'update': return 'update';
      case 'delete': return 'delete';
      case 'complete': return 'complete';
      default: return 'default';
    }
  }

  getActivityIcon(action: string): string {
    switch (action) {
      case 'login': return '🔐';
      case 'logout': return '🚪';
      case 'create': return '➕';
      case 'update': return '✏️';
      case 'delete': return '🗑️';
      case 'complete': return '✅';
      default: return '📝';
    }
  }
}