import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { TaskService } from '../../../services/task.service';
import { ProjectService } from '../../../services/project.service';
import { UserService } from '../../../services/user.service';
import { TaskStats } from '../../../models/task.model';
import { ProjectStats } from '../../../models/project.model';
import { UserStats } from '../../../models/user.model';
import { HighlightDirective } from '../../../directives/highlight.directive';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, HighlightDirective],
  template: `
    <div class="analytics-container">
      <div class="page-header">
        <div class="header-content">
          <h1 class="page-title">System Analytics</h1>
          <p class="page-subtitle">Comprehensive overview of system performance and usage</p>
        </div>
      </div>

      <!-- Overview Stats -->
      <div class="overview-section" *ngIf="combinedStats$ | async as stats">
        <div class="stats-grid">
          <div class="stat-card primary" appHighlight="var(--primary-light)">
            <div class="stat-header">
              <div class="stat-icon">👥</div>
              <h3 class="stat-title">Users</h3>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ stats.userStats.totalUsers }}</div>
              <div class="stat-change" 
                   [class.positive]="stats.userStats.userGrowthRate > 0"
                   [class.negative]="stats.userStats.userGrowthRate < 0">
                {{ stats.userStats.userGrowthRate > 0 ? '+' : '' }}{{ stats.userStats.userGrowthRate }}%
              </div>
            </div>
          </div>

          <div class="stat-card secondary" appHighlight="var(--secondary-light)">
            <div class="stat-header">
              <div class="stat-icon">📁</div>
              <h3 class="stat-title">Projects</h3>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ stats.projectStats.total }}</div>
              <div class="stat-detail">{{ stats.projectStats.active }} active</div>
            </div>
          </div>

          <div class="stat-card success" appHighlight="var(--success-light)">
            <div class="stat-header">
              <div class="stat-icon">✓</div>
              <h3 class="stat-title">Tasks</h3>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ stats.taskStats.total }}</div>
              <div class="stat-detail">{{ stats.taskStats.completed }} completed</div>
            </div>
          </div>

          <div class="stat-card warning" appHighlight="var(--warning-light)">
            <div class="stat-header">
              <div class="stat-icon">💰</div>
              <h3 class="stat-title">Budget</h3>
            </div>
            <div class="stat-content">
              <div class="stat-number">\${{ (stats.projectStats.totalBudget / 1000) | number:'1.0-0' }}K</div>
              <div class="stat-detail">\${{ (stats.projectStats.spentBudget / 1000) | number:'1.0-0' }}K spent</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Detailed Analytics -->
      <div class="analytics-grid" *ngIf="combinedStats$ | async as stats">
        <!-- User Analytics -->
        <div class="analytics-card">
          <div class="card-header">
            <h3 class="card-title">User Analytics</h3>
          </div>
          <div class="card-content">
            <div class="metric-row">
              <div class="metric-item">
                <div class="metric-label">Total Users</div>
                <div class="metric-value">{{ stats.userStats.totalUsers }}</div>
              </div>
              <div class="metric-item">
                <div class="metric-label">Active Users</div>
                <div class="metric-value success">{{ stats.userStats.activeUsers }}</div>
              </div>
            </div>
            
            <div class="metric-row">
              <div class="metric-item">
                <div class="metric-label">Inactive Users</div>
                <div class="metric-value warning">{{ stats.userStats.inactiveUsers }}</div>
              </div>
              <div class="metric-item">
                <div class="metric-label">New This Month</div>
                <div class="metric-value primary">{{ stats.userStats.newUsersThisMonth }}</div>
              </div>
            </div>

            <div class="progress-section">
              <div class="progress-label">User Activity Rate</div>
              <div class="progress-bar">
                <div class="progress-fill" 
                     [style.width.%]="(stats.userStats.activeUsers / stats.userStats.totalUsers) * 100">
                </div>
              </div>
              <div class="progress-text">
                {{ ((stats.userStats.activeUsers / stats.userStats.totalUsers) * 100) | number:'1.0-0' }}% active
              </div>
            </div>
          </div>
        </div>

        <!-- Project Analytics -->
        <div class="analytics-card">
          <div class="card-header">
            <h3 class="card-title">Project Analytics</h3>
          </div>
          <div class="card-content">
            <div class="metric-row">
              <div class="metric-item">
                <div class="metric-label">Total Projects</div>
                <div class="metric-value">{{ stats.projectStats.total }}</div>
              </div>
              <div class="metric-item">
                <div class="metric-label">Active Projects</div>
                <div class="metric-value success">{{ stats.projectStats.active }}</div>
              </div>
            </div>
            
            <div class="metric-row">
              <div class="metric-item">
                <div class="metric-label">Completed</div>
                <div class="metric-value primary">{{ stats.projectStats.completed }}</div>
              </div>
              <div class="metric-item">
                <div class="metric-label">On Hold</div>
                <div class="metric-value warning">{{ stats.projectStats.onHold }}</div>
              </div>
            </div>

            <div class="progress-section">
              <div class="progress-label">Project Completion Rate</div>
              <div class="progress-bar">
                <div class="progress-fill" 
                     [style.width.%]="(stats.projectStats.completed / stats.projectStats.total) * 100">
                </div>
              </div>
              <div class="progress-text">
                {{ ((stats.projectStats.completed / stats.projectStats.total) * 100) | number:'1.0-0' }}% completed
              </div>
            </div>
          </div>
        </div>

        <!-- Task Analytics -->
        <div class="analytics-card">
          <div class="card-header">
            <h3 class="card-title">Task Analytics</h3>
          </div>
          <div class="card-content">
            <div class="metric-row">
              <div class="metric-item">
                <div class="metric-label">Total Tasks</div>
                <div class="metric-value">{{ stats.taskStats.total }}</div>
              </div>
              <div class="metric-item">
                <div class="metric-label">In Progress</div>
                <div class="metric-value warning">{{ stats.taskStats.inProgress }}</div>
              </div>
            </div>
            
            <div class="metric-row">
              <div class="metric-item">
                <div class="metric-label">Completed</div>
                <div class="metric-value success">{{ stats.taskStats.completed }}</div>
              </div>
              <div class="metric-item">
                <div class="metric-label">Overdue</div>
                <div class="metric-value error">{{ stats.taskStats.overdue }}</div>
              </div>
            </div>

            <div class="progress-section">
              <div class="progress-label">Task Completion Rate</div>
              <div class="progress-bar">
                <div class="progress-fill" 
                     [style.width.%]="(stats.taskStats.completed / stats.taskStats.total) * 100">
                </div>
              </div>
              <div class="progress-text">
                {{ ((stats.taskStats.completed / stats.taskStats.total) * 100) | number:'1.0-0' }}% completed
              </div>
            </div>
          </div>
        </div>

        <!-- Performance Metrics -->
        <div class="analytics-card">
          <div class="card-header">
            <h3 class="card-title">Performance Metrics</h3>
          </div>
          <div class="card-content">
            <div class="metric-row">
              <div class="metric-item">
                <div class="metric-label">Avg. Project Progress</div>
                <div class="metric-value">{{ stats.projectStats.averageProgress }}%</div>
              </div>
              <div class="metric-item">
                <div class="metric-label">Budget Utilization</div>
                <div class="metric-value">{{ ((stats.projectStats.spentBudget / stats.projectStats.totalBudget) * 100) | number:'1.0-0' }}%</div>
              </div>
            </div>
            
            <div class="metric-row">
              <div class="metric-item">
                <div class="metric-label">Tasks This Week</div>
                <div class="metric-value success">{{ stats.taskStats.completedThisWeek }}</div>
              </div>
              <div class="metric-item">
                <div class="metric-label">Avg. Completion Time</div>
                <div class="metric-value">{{ stats.taskStats.averageCompletionTime }}h</div>
              </div>
            </div>

            <div class="efficiency-section">
              <div class="efficiency-label">System Efficiency</div>
              <div class="efficiency-score" 
                   [class.excellent]="getEfficiencyScore(stats) >= 80"
                   [class.good]="getEfficiencyScore(stats) >= 60 && getEfficiencyScore(stats) < 80"
                   [class.average]="getEfficiencyScore(stats) < 60">
                {{ getEfficiencyScore(stats) }}%
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .analytics-container {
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
    
    .overview-section {
      margin-bottom: var(--space-8);
    }
    
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: var(--space-6);
    }
    
    .stat-card {
      background: var(--white);
      border-radius: var(--radius-xl);
      padding: var(--space-6);
      box-shadow: var(--shadow-lg);
      transition: all var(--transition-normal);
      position: relative;
      overflow: hidden;
    }
    
    .stat-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
    }
    
    .stat-card.primary::before { background: linear-gradient(90deg, var(--primary), var(--primary-dark)); }
    .stat-card.secondary::before { background: linear-gradient(90deg, var(--secondary), var(--secondary-dark)); }
    .stat-card.success::before { background: linear-gradient(90deg, var(--success), var(--success-dark)); }
    .stat-card.warning::before { background: linear-gradient(90deg, var(--warning), var(--warning-dark)); }
    
    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-xl);
    }
    
    .stat-header {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      margin-bottom: var(--space-4);
    }
    
    .stat-icon {
      font-size: var(--font-size-2xl);
    }
    
    .stat-title {
      color: var(--gray-700);
      font-size: var(--font-size-lg);
      margin: 0;
    }
    
    .stat-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .stat-number {
      font-size: var(--font-size-4xl);
      font-weight: 700;
      color: var(--gray-900);
    }
    
    .stat-change {
      font-size: var(--font-size-sm);
      font-weight: 600;
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-full);
    }
    
    .stat-change.positive {
      background: var(--success-light);
      color: var(--success-dark);
    }
    
    .stat-change.negative {
      background: var(--error-light);
      color: var(--error-dark);
    }
    
    .stat-detail {
      font-size: var(--font-size-sm);
      color: var(--gray-600);
    }
    
    .analytics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: var(--space-6);
    }
    
    .analytics-card {
      background: var(--white);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-md);
      overflow: hidden;
    }
    
    .card-header {
      padding: var(--space-6);
      border-bottom: 1px solid var(--gray-200);
      background: var(--gray-50);
    }
    
    .card-title {
      color: var(--gray-900);
      margin: 0;
    }
    
    .card-content {
      padding: var(--space-6);
    }
    
    .metric-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-4);
      margin-bottom: var(--space-6);
    }
    
    .metric-item {
      text-align: center;
      padding: var(--space-4);
      background: var(--gray-50);
      border-radius: var(--radius-lg);
    }
    
    .metric-label {
      font-size: var(--font-size-sm);
      color: var(--gray-600);
      margin-bottom: var(--space-2);
    }
    
    .metric-value {
      font-size: var(--font-size-xl);
      font-weight: 700;
      color: var(--gray-900);
    }
    
    .metric-value.primary { color: var(--primary); }
    .metric-value.success { color: var(--success); }
    .metric-value.warning { color: var(--warning); }
    .metric-value.error { color: var(--error); }
    
    .progress-section {
      margin-top: var(--space-6);
      padding-top: var(--space-4);
      border-top: 1px solid var(--gray-200);
    }
    
    .progress-label {
      font-size: var(--font-size-sm);
      color: var(--gray-700);
      font-weight: 500;
      margin-bottom: var(--space-3);
    }
    
    .progress-bar {
      height: 8px;
      background: var(--gray-200);
      border-radius: var(--radius-full);
      overflow: hidden;
      margin-bottom: var(--space-2);
    }
    
    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, var(--primary), var(--primary-dark));
      border-radius: var(--radius-full);
      transition: width var(--transition-normal);
    }
    
    .progress-text {
      font-size: var(--font-size-xs);
      color: var(--gray-600);
      text-align: center;
    }
    
    .efficiency-section {
      margin-top: var(--space-6);
      padding-top: var(--space-4);
      border-top: 1px solid var(--gray-200);
      text-align: center;
    }
    
    .efficiency-label {
      font-size: var(--font-size-sm);
      color: var(--gray-700);
      font-weight: 500;
      margin-bottom: var(--space-3);
    }
    
    .efficiency-score {
      font-size: var(--font-size-3xl);
      font-weight: 700;
      padding: var(--space-4);
      border-radius: var(--radius-xl);
    }
    
    .efficiency-score.excellent {
      background: var(--success-light);
      color: var(--success-dark);
    }
    
    .efficiency-score.good {
      background: var(--warning-light);
      color: var(--warning-dark);
    }
    
    .efficiency-score.average {
      background: var(--error-light);
      color: var(--error-dark);
    }
    
    @media (max-width: 768px) {
      .stats-grid {
        grid-template-columns: 1fr;
      }
      
      .analytics-grid {
        grid-template-columns: 1fr;
      }
      
      .metric-row {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AnalyticsComponent implements OnInit {
  combinedStats$!: Observable<any>;

  constructor(
    private taskService: TaskService,
    private projectService: ProjectService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.combinedStats$ = combineLatest([
      this.taskService.getTaskStats(),
      this.projectService.getProjectStats(),
      this.userService.getUserStats()
    ]).pipe(
      map(([taskStats, projectStats, userStats]) => ({
        taskStats,
        projectStats,
        userStats
      }))
    );
  }

  getEfficiencyScore(stats: any): number {
    const taskEfficiency = (stats.taskStats.completed / stats.taskStats.total) * 100;
    const projectEfficiency = (stats.projectStats.completed / stats.projectStats.total) * 100;
    const userActivity = (stats.userStats.activeUsers / stats.userStats.totalUsers) * 100;
    
    return Math.round((taskEfficiency + projectEfficiency + userActivity) / 3);
  }
}