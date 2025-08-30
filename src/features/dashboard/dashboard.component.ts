import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Observable, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';
import { TaskService } from '../../services/task.service';
import { ProjectService } from '../../services/project.service';
import { UserService } from '../../services/user.service';
import { User, UserRole } from '../../models/user.model';
import { TaskStats } from '../../models/task.model';
import { ProjectStats } from '../../models/project.model';
import { UserStats } from '../../models/user.model';
import { StatusColorPipe } from '../../pipes/status-color.pipe';
import { TimeAgoPipe } from '../../pipes/time-ago.pipe';
import { HighlightDirective } from '../../directives/highlight.directive';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, StatusColorPipe, TimeAgoPipe, HighlightDirective],
  template: `
    <div class="dashboard-container">
      <div class="dashboard-header">
        <div class="welcome-section">
          <h1 class="dashboard-title">
            Welcome back, {{ (authService.currentUser$ | async)?.firstName }}! 👋
          </h1>
          <p class="dashboard-subtitle">
            Here's what's happening with your projects today
          </p>
        </div>
        
        <div class="quick-actions">
          <button routerLink="/tasks/create" class="btn btn-primary">
            <span class="btn-icon">➕</span>
            New Task
          </button>
          <button routerLink="/projects/create" class="btn btn-secondary">
            <span class="btn-icon">📁</span>
            New Project
          </button>
        </div>
      </div>

      <!-- User Dashboard -->
      <div *ngIf="!isAdmin" class="dashboard-content">
        <!-- Stats Cards -->
        <div class="stats-grid" *ngIf="taskStats$ | async as taskStats">
          <div class="stat-card" appHighlight="var(--primary-light)">
            <div class="stat-icon primary">📋</div>
            <div class="stat-content">
              <h3 class="stat-number">{{ taskStats.total }}</h3>
              <p class="stat-label">Total Tasks</p>
            </div>
          </div>
          
          <div class="stat-card" appHighlight="var(--warning-light)">
            <div class="stat-icon warning">⏳</div>
            <div class="stat-content">
              <h3 class="stat-number">{{ taskStats.inProgress }}</h3>
              <p class="stat-label">In Progress</p>
            </div>
          </div>
          
          <div class="stat-card" appHighlight="var(--success-light)">
            <div class="stat-icon success">✅</div>
            <div class="stat-content">
              <h3 class="stat-number">{{ taskStats.completed }}</h3>
              <p class="stat-label">Completed</p>
            </div>
          </div>
          
          <div class="stat-card" appHighlight="var(--error-light)">
            <div class="stat-icon error">⚠️</div>
            <div class="stat-content">
              <h3 class="stat-number">{{ taskStats.overdue }}</h3>
              <p class="stat-label">Overdue</p>
            </div>
          </div>
        </div>

        <!-- Recent Activities & Quick Stats -->
        <div class="dashboard-grid">
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Recent Tasks</h3>
              <a routerLink="/tasks" class="view-all-link">View all</a>
            </div>
            <div class="recent-tasks" *ngIf="recentTasks$ | async as tasks">
              <div 
                *ngFor="let task of tasks | slice:0:5" 
                class="task-item"
                appHighlight>
                <div class="task-priority" 
                     [style.background-color]="task.priority | statusColor:'priority'">
                </div>
                <div class="task-details">
                  <h4 class="task-title">{{ task.title }}</h4>
                  <p class="task-meta">
                    <span class="task-status" 
                          [style.color]="task.status | statusColor">
                      {{ task.status | titlecase }}
                    </span>
                    • {{ task.createdAt | timeAgo }}
                  </p>
                </div>
                <div class="task-due" *ngIf="task.dueDate">
                  {{ task.dueDate | date:'MMM d' }}
                </div>
              </div>
              
              <div *ngIf="tasks.length === 0" class="empty-state">
                <p>No tasks yet. <a routerLink="/tasks/create">Create your first task</a></p>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Project Overview</h3>
              <a routerLink="/projects" class="view-all-link">View all</a>
            </div>
            <div class="project-overview" *ngIf="projectStats$ | async as projectStats">
              <div class="progress-ring">
                <div class="progress-circle">
                  <span class="progress-text">{{ projectStats.averageProgress }}%</span>
                </div>
              </div>
              <div class="project-stats">
                <div class="project-stat">
                  <span class="stat-value">{{ projectStats.active }}</span>
                  <span class="stat-name">Active</span>
                </div>
                <div class="project-stat">
                  <span class="stat-value">{{ projectStats.completed }}</span>
                  <span class="stat-name">Completed</span>
                </div>
                <div class="project-stat">
                  <span class="stat-value">{{ projectStats.total }}</span>
                  <span class="stat-name">Total</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Admin Dashboard -->
      <div *ngIf="isAdmin" class="dashboard-content">
        <!-- Admin Stats -->
        <div class="stats-grid" *ngIf="combinedStats$ | async as stats">
          <div class="stat-card" appHighlight="var(--primary-light)">
            <div class="stat-icon primary">👥</div>
            <div class="stat-content">
              <h3 class="stat-number">{{ stats.userStats.totalUsers }}</h3>
              <p class="stat-label">Total Users</p>
            </div>
          </div>
          
          <div class="stat-card" appHighlight="var(--success-light)">
            <div class="stat-icon success">🟢</div>
            <div class="stat-content">
              <h3 class="stat-number">{{ stats.userStats.activeUsers }}</h3>
              <p class="stat-label">Active Users</p>
            </div>
          </div>
          
          <div class="stat-card" appHighlight="var(--secondary-light)">
            <div class="stat-icon secondary">📁</div>
            <div class="stat-content">
              <h3 class="stat-number">{{ stats.projectStats.total }}</h3>
              <p class="stat-label">Total Projects</p>
            </div>
          </div>
          
          <div class="stat-card" appHighlight="var(--accent-light)">
            <div class="stat-icon accent">✓</div>
            <div class="stat-content">
              <h3 class="stat-number">{{ stats.taskStats.total }}</h3>
              <p class="stat-label">Total Tasks</p>
            </div>
          </div>
        </div>

        <!-- Admin Overview -->
        <div class="dashboard-grid">
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">System Overview</h3>
              <a routerLink="/admin/analytics" class="view-all-link">View details</a>
            </div>
            <div class="system-overview" *ngIf="combinedStats$ | async as stats">
              <div class="overview-item">
                <div class="overview-label">User Growth</div>
                <div class="overview-value" 
                     [class.positive]="stats.userStats.userGrowthRate > 0"
                     [class.negative]="stats.userStats.userGrowthRate < 0">
                  {{ stats.userStats.userGrowthRate }}%
                </div>
              </div>
              
              <div class="overview-item">
                <div class="overview-label">Project Completion</div>
                <div class="overview-value">
                  {{ ((stats.projectStats.completed / stats.projectStats.total) * 100) | number:'1.0-0' }}%
                </div>
              </div>
              
              <div class="overview-item">
                <div class="overview-label">Task Efficiency</div>
                <div class="overview-value">
                  {{ ((stats.taskStats.completed / stats.taskStats.total) * 100) | number:'1.0-0' }}%
                </div>
              </div>
              
              <div class="overview-item">
                <div class="overview-label">Active Projects</div>
                <div class="overview-value">{{ stats.projectStats.active }}</div>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Recent Activity</h3>
              <a routerLink="/admin/logs" class="view-all-link">View all</a>
            </div>
            <div class="activity-feed" *ngIf="recentActivities$ | async as activities">
              <div 
                *ngFor="let activity of activities | slice:0:6" 
                class="activity-item"
                appHighlight>
                <div class="activity-icon">📝</div>
                <div class="activity-content">
                  <p class="activity-description">{{ activity.description }}</p>
                  <span class="activity-time">{{ activity.timestamp | timeAgo }}</span>
                </div>
              </div>
              
              <div *ngIf="activities.length === 0" class="empty-state">
                <p>No recent activities</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: var(--space-6);
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-8);
      padding-bottom: var(--space-6);
      border-bottom: 1px solid var(--gray-200);
    }
    
    .welcome-section h1 {
      color: var(--gray-900);
      margin-bottom: var(--space-2);
    }
    
    .dashboard-subtitle {
      color: var(--gray-600);
      margin: 0;
    }
    
    .quick-actions {
      display: flex;
      gap: var(--space-3);
    }
    
    .btn-icon {
      margin-right: var(--space-2);
    }
    
    .stats-grid {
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
      cursor: pointer;
    }
    
    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-xl);
    }
    
    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: var(--radius-xl);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: var(--font-size-2xl);
      flex-shrink: 0;
    }
    
    .stat-icon.primary { background: linear-gradient(135deg, var(--primary-light), var(--primary)); }
    .stat-icon.warning { background: linear-gradient(135deg, var(--warning-light), var(--warning)); }
    .stat-icon.success { background: linear-gradient(135deg, var(--success-light), var(--success)); }
    .stat-icon.error { background: linear-gradient(135deg, var(--error-light), var(--error)); }
    .stat-icon.secondary { background: linear-gradient(135deg, var(--secondary-light), var(--secondary)); }
    .stat-icon.accent { background: linear-gradient(135deg, var(--accent-light), var(--accent)); }
    
    .stat-content {
      flex: 1;
    }
    
    .stat-number {
      font-size: var(--font-size-3xl);
      font-weight: 700;
      color: var(--gray-900);
      margin-bottom: var(--space-1);
    }
    
    .stat-label {
      color: var(--gray-600);
      font-size: var(--font-size-sm);
      margin: 0;
    }
    
    .dashboard-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: var(--space-6);
    }
    
    .card {
      background: var(--white);
      border-radius: var(--radius-xl);
      padding: var(--space-6);
      box-shadow: var(--shadow-md);
      transition: all var(--transition-normal);
    }
    
    .card:hover {
      box-shadow: var(--shadow-lg);
    }
    
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-6);
      padding-bottom: var(--space-4);
      border-bottom: 1px solid var(--gray-200);
    }
    
    .card-title {
      color: var(--gray-900);
      margin: 0;
    }
    
    .view-all-link {
      color: var(--primary);
      text-decoration: none;
      font-size: var(--font-size-sm);
      font-weight: 500;
    }
    
    .view-all-link:hover {
      text-decoration: underline;
    }
    
    .task-item {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-3);
      border-radius: var(--radius-lg);
      transition: all var(--transition-fast);
      margin-bottom: var(--space-2);
    }
    
    .task-priority {
      width: 4px;
      height: 40px;
      border-radius: var(--radius-sm);
    }
    
    .task-details {
      flex: 1;
      min-width: 0;
    }
    
    .task-title {
      font-size: var(--font-size-base);
      font-weight: 500;
      color: var(--gray-900);
      margin: 0 0 var(--space-1);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    
    .task-meta {
      font-size: var(--font-size-sm);
      color: var(--gray-600);
      margin: 0;
    }
    
    .task-status {
      font-weight: 500;
    }
    
    .task-due {
      font-size: var(--font-size-sm);
      color: var(--gray-700);
      font-weight: 500;
    }
    
    .project-overview {
      display: flex;
      align-items: center;
      gap: var(--space-6);
    }
    
    .progress-ring {
      flex-shrink: 0;
    }
    
    .progress-circle {
      width: 100px;
      height: 100px;
      border-radius: 50%;
      background: conic-gradient(var(--primary) 65%, var(--gray-200) 65%);
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }
    
    .progress-circle::before {
      content: '';
      width: 70px;
      height: 70px;
      border-radius: 50%;
      background: var(--white);
      position: absolute;
    }
    
    .progress-text {
      font-size: var(--font-size-lg);
      font-weight: 700;
      color: var(--primary);
      z-index: 1;
    }
    
    .project-stats {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }
    
    .project-stat {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }
    
    .stat-value {
      font-size: var(--font-size-xl);
      font-weight: 700;
      color: var(--gray-900);
      min-width: 40px;
    }
    
    .stat-name {
      color: var(--gray-600);
      font-size: var(--font-size-sm);
    }
    
    .system-overview {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: var(--space-4);
    }
    
    .overview-item {
      padding: var(--space-4);
      background: var(--gray-50);
      border-radius: var(--radius-lg);
      text-align: center;
    }
    
    .overview-label {
      font-size: var(--font-size-sm);
      color: var(--gray-600);
      margin-bottom: var(--space-2);
    }
    
    .overview-value {
      font-size: var(--font-size-xl);
      font-weight: 700;
      color: var(--gray-900);
    }
    
    .overview-value.positive {
      color: var(--success);
    }
    
    .overview-value.negative {
      color: var(--error);
    }
    
    .activity-item {
      display: flex;
      align-items: flex-start;
      gap: var(--space-3);
      padding: var(--space-3);
      border-radius: var(--radius-lg);
      transition: all var(--transition-fast);
      margin-bottom: var(--space-2);
    }
    
    .activity-icon {
      width: 32px;
      height: 32px;
      background: var(--primary-light);
      border-radius: var(--radius-lg);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    
    .activity-content {
      flex: 1;
    }
    
    .activity-description {
      font-size: var(--font-size-sm);
      color: var(--gray-900);
      margin: 0 0 var(--space-1);
    }
    
    .activity-time {
      font-size: var(--font-size-xs);
      color: var(--gray-600);
    }
    
    .empty-state {
      text-align: center;
      color: var(--gray-600);
      padding: var(--space-8) var(--space-4);
    }
    
    .empty-state a {
      color: var(--primary);
      text-decoration: none;
    }
    
    .empty-state a:hover {
      text-decoration: underline;
    }
    
    @media (max-width: 768px) {
      .dashboard-header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-4);
      }
      
      .quick-actions {
        width: 100%;
        justify-content: center;
      }
      
      .stats-grid {
        grid-template-columns: 1fr;
      }
      
      .dashboard-grid {
        grid-template-columns: 1fr;
      }
      
      .system-overview {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  taskStats$!: Observable<TaskStats>;
  projectStats$!: Observable<ProjectStats>;
  userStats$!: Observable<UserStats>;
  recentTasks$!: Observable<any[]>;
  recentActivities$!: Observable<any[]>;
  combinedStats$!: Observable<any>;

  constructor(
    public authService: AuthService,
    private taskService: TaskService,
    private projectService: ProjectService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  get isAdmin(): boolean {
    const user = this.authService.getCurrentUser();
    return user?.role === UserRole.ADMIN;
  }

  private loadDashboardData(): void {
    this.taskStats$ = this.taskService.getTaskStats();
    this.projectStats$ = this.projectService.getProjectStats();
    this.userStats$ = this.userService.getUserStats();
    this.recentTasks$ = this.taskService.tasks$;
    this.recentActivities$ = this.userService.activities$;

    // Load initial data
    this.taskService.loadTasks();
    this.projectService.loadProjects();
    this.userService.getUserActivities();

    // Combined stats for admin dashboard
    if (this.isAdmin) {
      this.combinedStats$ = combineLatest([
        this.taskStats$,
        this.projectStats$,
        this.userStats$
      ]).pipe(
        map(([taskStats, projectStats, userStats]) => ({
          taskStats,
          projectStats,
          userStats
        }))
      );
    }
  }
}