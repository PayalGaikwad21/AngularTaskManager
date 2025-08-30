import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Observable, switchMap } from 'rxjs';
import { ProjectService } from '../../../services/project.service';
import { TaskService } from '../../../services/task.service';
import { Project } from '../../../models/project.model';
import { Task } from '../../../models/task.model';
import { StatusColorPipe } from '../../../pipes/status-color.pipe';
import { TimeAgoPipe } from '../../../pipes/time-ago.pipe';
import { HighlightDirective } from '../../../directives/highlight.directive';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, StatusColorPipe, TimeAgoPipe, HighlightDirective],
  template: `
    <div class="project-detail-container" *ngIf="project$ | async as project">
      <!-- Header -->
      <div class="page-header">
        <div class="header-nav">
          <button routerLink="/projects" class="btn btn-ghost">
            <span class="btn-icon">←</span>
            Back to Projects
          </button>
        </div>
        
        <div class="project-header">
          <div class="project-info">
            <div class="project-color" [style.background-color]="project.color"></div>
            <div class="project-meta">
              <h1 class="project-title">{{ project.name }}</h1>
              <div class="project-badges">
                <span class="status-badge" 
                      [style.color]="project.status | statusColor:'project'">
                  {{ project.status | titlecase }}
                </span>
                <span class="priority-badge" 
                      [style.color]="project.priority | statusColor:'priority'">
                  {{ project.priority | titlecase }}
                </span>
              </div>
            </div>
          </div>
          
          <div class="header-actions">
            <button class="btn btn-primary" [routerLink]="['/tasks/create']" [queryParams]="{projectId: project.id}">
              <span class="btn-icon">➕</span>
              Add Task
            </button>
            <button class="btn btn-secondary">
              <span class="btn-icon">⚙️</span>
              Settings
            </button>
          </div>
        </div>
      </div>

      <!-- Project Overview -->
      <div class="project-overview">
        <div class="overview-card">
          <h3 class="card-title">Description</h3>
          <p class="project-description">{{ project.description }}</p>
        </div>

        <div class="overview-stats">
          <div class="stat-card" appHighlight="var(--primary-light)">
            <div class="stat-icon">📊</div>
            <div class="stat-content">
              <div class="stat-value">{{ project.progress }}%</div>
              <div class="stat-label">Progress</div>
            </div>
          </div>

          <div class="stat-card" appHighlight="var(--success-light)">
            <div class="stat-icon">👥</div>
            <div class="stat-content">
              <div class="stat-value">{{ project.teamMembers.length }}</div>
              <div class="stat-label">Team Members</div>
            </div>
          </div>

          <div class="stat-card" appHighlight="var(--warning-light)" *ngIf="project.budget">
            <div class="stat-icon">💰</div>
            <div class="stat-content">
              <div class="stat-value">\${{ project.spentBudget | number }}K</div>
              <div class="stat-label">of \${{ project.budget | number }}K</div>
            </div>
          </div>

          <div class="stat-card" appHighlight="var(--accent-light)" *ngIf="project.endDate">
            <div class="stat-icon">📅</div>
            <div class="stat-content">
              <div class="stat-value">{{ project.endDate | date:'MMM d' }}</div>
              <div class="stat-label">Due Date</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Progress Bar -->
      <div class="progress-section" *ngIf="project.progress > 0">
        <div class="progress-header">
          <h3>Project Progress</h3>
          <span class="progress-percentage">{{ project.progress }}%</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" 
               [style.width.%]="project.progress"
               [style.background-color]="project.color">
          </div>
        </div>
      </div>

      <!-- Tasks Section -->
      <div class="tasks-section">
        <div class="section-header">
          <h3 class="section-title">Tasks</h3>
          <button class="btn btn-outline btn-sm" [routerLink]="['/tasks/create']" [queryParams]="{projectId: project.id}">
            <span class="btn-icon">➕</span>
            New Task
          </button>
        </div>

        <div class="tasks-grid" *ngIf="projectTasks$ | async as tasks">
          <div 
            *ngFor="let task of tasks" 
            class="task-card"
            appHighlight
            [routerLink]="['/tasks', task.id]">
            
            <div class="task-header">
              <div class="task-priority" 
                   [style.background-color]="task.priority | statusColor:'priority'">
              </div>
              <span class="task-status" 
                    [style.color]="task.status | statusColor">
                {{ task.status | titlecase }}
              </span>
            </div>

            <div class="task-content">
              <h4 class="task-title">{{ task.title }}</h4>
              <p class="task-description">{{ task.description }}</p>
              
              <div class="task-meta">
                <div class="task-dates" *ngIf="task.dueDate">
                  <span class="meta-label">Due:</span>
                  <span class="meta-value">{{ task.dueDate | date:'MMM d, y' }}</span>
                </div>
                <div class="task-hours" *ngIf="task.estimatedHours">
                  <span class="meta-label">Est:</span>
                  <span class="meta-value">{{ task.estimatedHours }}h</span>
                </div>
              </div>

              <div class="task-tags">
                <span *ngFor="let tag of task.tags" class="task-tag">
                  {{ tag }}
                </span>
              </div>
            </div>

            <div class="task-footer">
              <span class="task-created">{{ task.createdAt | timeAgo }}</span>
            </div>
          </div>

          <div *ngIf="tasks.length === 0" class="empty-tasks">
            <div class="empty-icon">📝</div>
            <h4>No tasks yet</h4>
            <p>Get started by <a [routerLink]="['/tasks/create']" [queryParams]="{projectId: project.id}">creating your first task</a></p>
          </div>
        </div>
      </div>

      <!-- Team Members -->
      <div class="team-section">
        <div class="section-header">
          <h3 class="section-title">Team Members</h3>
          <button class="btn btn-outline btn-sm">
            <span class="btn-icon">👥</span>
            Manage Team
          </button>
        </div>

        <div class="team-grid">
          <div 
            *ngFor="let member of project.teamMembers" 
            class="member-card"
            appHighlight>
            <img [src]="member.user?.avatar" [alt]="member.user?.firstName" class="member-avatar">
            <div class="member-info">
              <h4 class="member-name">{{ member.user?.firstName }} {{ member.user?.lastName }}</h4>
              <span class="member-role">{{ member.role | titlecase }}</span>
            </div>
            <span class="member-joined">{{ member.joinedAt | timeAgo }}</span>
          </div>
        </div>
      </div>

      <!-- Project Tags -->
      <div class="tags-section" *ngIf="project.tags.length > 0">
        <h3 class="section-title">Tags</h3>
        <div class="project-tags">
          <span *ngFor="let tag of project.tags" class="project-tag">
            {{ tag }}
          </span>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div *ngIf="!(project$ | async)" class="loading-state">
      <div class="loading-spinner"></div>
      <p>Loading project details...</p>
    </div>
  `,
  styles: [`
    .project-detail-container {
      padding: var(--space-6);
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .page-header {
      margin-bottom: var(--space-8);
    }
    
    .header-nav {
      margin-bottom: var(--space-4);
    }
    
    .btn-icon {
      margin-right: var(--space-2);
    }
    
    .project-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--space-6);
      background: var(--white);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-lg);
    }
    
    .project-info {
      display: flex;
      align-items: center;
      gap: var(--space-4);
    }
    
    .project-color {
      width: 6px;
      height: 60px;
      border-radius: var(--radius-sm);
    }
    
    .project-title {
      color: var(--gray-900);
      margin-bottom: var(--space-2);
    }
    
    .project-badges {
      display: flex;
      gap: var(--space-3);
    }
    
    .status-badge,
    .priority-badge {
      font-size: var(--font-size-xs);
      font-weight: 600;
      padding: var(--space-1) var(--space-3);
      border-radius: var(--radius-full);
      background: var(--gray-100);
    }
    
    .header-actions {
      display: flex;
      gap: var(--space-3);
    }
    
    .project-overview {
      display: grid;
      grid-template-columns: 1fr 300px;
      gap: var(--space-6);
      margin-bottom: var(--space-8);
    }
    
    .overview-card {
      background: var(--white);
      border-radius: var(--radius-xl);
      padding: var(--space-6);
      box-shadow: var(--shadow-md);
    }
    
    .card-title {
      color: var(--gray-900);
      margin-bottom: var(--space-4);
    }
    
    .project-description {
      color: var(--gray-700);
      line-height: 1.6;
      margin: 0;
    }
    
    .overview-stats {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-4);
    }
    
    .stat-card {
      background: var(--white);
      border-radius: var(--radius-lg);
      padding: var(--space-4);
      box-shadow: var(--shadow-md);
      display: flex;
      align-items: center;
      gap: var(--space-3);
      transition: all var(--transition-normal);
    }
    
    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-lg);
    }
    
    .stat-icon {
      font-size: var(--font-size-xl);
    }
    
    .stat-content {
      text-align: center;
    }
    
    .stat-value {
      font-size: var(--font-size-lg);
      font-weight: 700;
      color: var(--gray-900);
      margin-bottom: var(--space-1);
    }
    
    .stat-label {
      font-size: var(--font-size-xs);
      color: var(--gray-600);
    }
    
    .progress-section {
      background: var(--white);
      border-radius: var(--radius-xl);
      padding: var(--space-6);
      box-shadow: var(--shadow-md);
      margin-bottom: var(--space-8);
    }
    
    .progress-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-4);
    }
    
    .progress-header h3 {
      color: var(--gray-900);
      margin: 0;
    }
    
    .progress-percentage {
      font-size: var(--font-size-lg);
      font-weight: 700;
      color: var(--primary);
    }
    
    .progress-bar {
      height: 12px;
      background: var(--gray-200);
      border-radius: var(--radius-full);
      overflow: hidden;
    }
    
    .progress-fill {
      height: 100%;
      border-radius: var(--radius-full);
      transition: width var(--transition-normal);
    }
    
    .tasks-section,
    .team-section,
    .tags-section {
      background: var(--white);
      border-radius: var(--radius-xl);
      padding: var(--space-6);
      box-shadow: var(--shadow-md);
      margin-bottom: var(--space-6);
    }
    
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-6);
      padding-bottom: var(--space-4);
      border-bottom: 1px solid var(--gray-200);
    }
    
    .section-title {
      color: var(--gray-900);
      margin: 0;
    }
    
    .tasks-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: var(--space-4);
    }
    
    .task-card {
      background: var(--gray-50);
      border-radius: var(--radius-lg);
      padding: var(--space-4);
      transition: all var(--transition-normal);
      cursor: pointer;
      text-decoration: none;
      color: inherit;
    }
    
    .task-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-md);
    }
    
    .task-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-3);
    }
    
    .task-priority {
      width: 4px;
      height: 24px;
      border-radius: var(--radius-sm);
    }
    
    .task-status {
      font-size: var(--font-size-xs);
      font-weight: 600;
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-full);
      background: var(--white);
    }
    
    .task-title {
      color: var(--gray-900);
      font-size: var(--font-size-base);
      margin-bottom: var(--space-2);
    }
    
    .task-description {
      color: var(--gray-600);
      font-size: var(--font-size-sm);
      line-height: 1.4;
      margin-bottom: var(--space-3);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    
    .task-meta {
      display: flex;
      gap: var(--space-4);
      margin-bottom: var(--space-3);
    }
    
    .task-dates,
    .task-hours {
      display: flex;
      align-items: center;
      gap: var(--space-1);
    }
    
    .meta-label {
      font-size: var(--font-size-xs);
      color: var(--gray-500);
      font-weight: 500;
    }
    
    .meta-value {
      font-size: var(--font-size-xs);
      color: var(--gray-700);
      font-weight: 600;
    }
    
    .task-tags {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-1);
      margin-bottom: var(--space-3);
    }
    
    .task-tag {
      background: var(--white);
      color: var(--gray-600);
      font-size: var(--font-size-xs);
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
    }
    
    .task-footer {
      padding-top: var(--space-3);
      border-top: 1px solid var(--gray-200);
    }
    
    .task-created {
      font-size: var(--font-size-xs);
      color: var(--gray-500);
    }
    
    .empty-tasks {
      grid-column: 1 / -1;
      text-align: center;
      padding: var(--space-8);
      color: var(--gray-600);
    }
    
    .empty-icon {
      font-size: 3rem;
      margin-bottom: var(--space-3);
    }
    
    .empty-tasks h4 {
      color: var(--gray-900);
      margin-bottom: var(--space-2);
    }
    
    .empty-tasks a {
      color: var(--primary);
      text-decoration: none;
    }
    
    .empty-tasks a:hover {
      text-decoration: underline;
    }
    
    .team-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: var(--space-4);
    }
    
    .member-card {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-4);
      background: var(--gray-50);
      border-radius: var(--radius-lg);
      transition: all var(--transition-fast);
    }
    
    .member-card:hover {
      background: var(--gray-100);
    }
    
    .member-avatar {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-full);
    }
    
    .member-info {
      flex: 1;
    }
    
    .member-name {
      color: var(--gray-900);
      font-size: var(--font-size-sm);
      margin-bottom: var(--space-1);
    }
    
    .member-role {
      color: var(--gray-600);
      font-size: var(--font-size-xs);
      background: var(--white);
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
    }
    
    .member-joined {
      font-size: var(--font-size-xs);
      color: var(--gray-500);
    }
    
    .project-tags {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }
    
    .project-tag {
      background: var(--primary-light);
      color: var(--primary-dark);
      font-size: var(--font-size-sm);
      padding: var(--space-2) var(--space-4);
      border-radius: var(--radius-full);
      font-weight: 500;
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
      .project-header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-4);
      }
      
      .header-actions {
        width: 100%;
        justify-content: center;
      }
      
      .project-overview {
        grid-template-columns: 1fr;
      }
      
      .overview-stats {
        grid-template-columns: 1fr;
      }
      
      .tasks-grid {
        grid-template-columns: 1fr;
      }
      
      .team-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ProjectDetailComponent implements OnInit {
  project$!: Observable<Project | undefined>;
  projectTasks$!: Observable<Task[]>;

  constructor(
    private route: ActivatedRoute,
    private projectService: ProjectService,
    private taskService: TaskService
  ) {}

  ngOnInit(): void {
    this.project$ = this.route.params.pipe(
      switchMap(params => this.projectService.getProjectById(params['id']))
    );

    this.projectTasks$ = this.route.params.pipe(
      switchMap(params => this.taskService.getTasksByProject(params['id']))
    );
  }
}