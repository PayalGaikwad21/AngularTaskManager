import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Observable, switchMap } from 'rxjs';
import { TaskService } from '../../../services/task.service';
import { ProjectService } from '../../../services/project.service';
import { Task, TaskStatus } from '../../../models/task.model';
import { Project } from '../../../models/project.model';
import { StatusColorPipe } from '../../../pipes/status-color.pipe';
import { TimeAgoPipe } from '../../../pipes/time-ago.pipe';
import { HighlightDirective } from '../../../directives/highlight.directive';

@Component({
  selector: 'app-task-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, StatusColorPipe, TimeAgoPipe, HighlightDirective],
  template: `
    <div class="task-detail-container" *ngIf="task$ | async as task">
      <!-- Header -->
      <div class="page-header">
        <div class="header-nav">
          <button routerLink="/tasks" class="btn btn-ghost">
            <span class="btn-icon">←</span>
            Back to Tasks
          </button>
        </div>
        
        <div class="task-header">
          <div class="task-info">
            <div class="task-priority" 
                 [style.background-color]="task.priority | statusColor:'priority'">
            </div>
            <div class="task-meta">
              <h1 class="task-title">{{ task.title }}</h1>
              <div class="task-badges">
                <span class="status-badge" 
                      [style.color]="task.status | statusColor">
                  {{ task.status | titlecase }}
                </span>
                <span class="priority-badge" 
                      [style.color]="task.priority | statusColor:'priority'">
                  {{ task.priority | titlecase }}
                </span>
              </div>
            </div>
          </div>
          
          <div class="header-actions">
            <button 
              *ngIf="task.status !== 'completed'" 
              class="btn btn-success"
              (click)="markAsCompleted(task)">
              <span class="btn-icon">✓</span>
              Mark Complete
            </button>
            <button class="btn btn-secondary">
              <span class="btn-icon">✏️</span>
              Edit Task
            </button>
          </div>
        </div>
      </div>

      <!-- Task Overview -->
      <div class="task-overview">
        <div class="overview-card">
          <h3 class="card-title">Description</h3>
          <p class="task-description">{{ task.description }}</p>
        </div>

        <div class="overview-stats">
          <div class="stat-card" appHighlight="var(--primary-light)" *ngIf="task.estimatedHours">
            <div class="stat-icon">⏱️</div>
            <div class="stat-content">
              <div class="stat-value">{{ task.estimatedHours }}h</div>
              <div class="stat-label">Estimated</div>
            </div>
          </div>

          <div class="stat-card" appHighlight="var(--success-light)" *ngIf="task.actualHours">
            <div class="stat-icon">⏰</div>
            <div class="stat-content">
              <div class="stat-value">{{ task.actualHours }}h</div>
              <div class="stat-label">Actual</div>
            </div>
          </div>

          <div class="stat-card" appHighlight="var(--warning-light)" *ngIf="task.dueDate">
            <div class="stat-icon">📅</div>
            <div class="stat-content">
              <div class="stat-value">{{ task.dueDate | date:'MMM d' }}</div>
              <div class="stat-label">Due Date</div>
            </div>
          </div>

          <div class="stat-card" appHighlight="var(--accent-light)">
            <div class="stat-icon">📁</div>
            <div class="stat-content">
              <div class="stat-value">{{ getProjectName(task.projectId) }}</div>
              <div class="stat-label">Project</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Task Details -->
      <div class="task-details">
        <div class="details-section">
          <h3 class="section-title">Task Information</h3>
          
          <div class="details-grid">
            <div class="detail-item">
              <span class="detail-label">Created</span>
              <span class="detail-value">{{ task.createdAt | date:'MMM d, y' }} ({{ task.createdAt | timeAgo }})</span>
            </div>
            
            <div class="detail-item">
              <span class="detail-label">Last Updated</span>
              <span class="detail-value">{{ task.updatedAt | date:'MMM d, y' }} ({{ task.updatedAt | timeAgo }})</span>
            </div>
            
            <div class="detail-item" *ngIf="task.completedAt">
              <span class="detail-label">Completed</span>
              <span class="detail-value">{{ task.completedAt | date:'MMM d, y' }} ({{ task.completedAt | timeAgo }})</span>
            </div>
            
            <div class="detail-item">
              <span class="detail-label">Status</span>
              <span class="detail-value status-value" 
                    [style.color]="task.status | statusColor">
                {{ task.status | titlecase }}
              </span>
            </div>
          </div>
        </div>

        <!-- Tags -->
        <div class="tags-section" *ngIf="task.tags.length > 0">
          <h3 class="section-title">Tags</h3>
          <div class="task-tags">
            <span *ngFor="let tag of task.tags" class="task-tag">
              {{ tag }}
            </span>
          </div>
        </div>

        <!-- Comments -->
        <div class="comments-section">
          <h3 class="section-title">Comments ({{ task.comments.length }})</h3>
          
          <div class="comments-list" *ngIf="task.comments.length > 0">
            <div 
              *ngFor="let comment of task.comments" 
              class="comment-item"
              appHighlight>
              <img [src]="comment.user?.avatar" [alt]="comment.user?.firstName" class="comment-avatar">
              <div class="comment-content">
                <div class="comment-header">
                  <span class="comment-author">{{ comment.user?.firstName }} {{ comment.user?.lastName }}</span>
                  <span class="comment-date">{{ comment.createdAt | timeAgo }}</span>
                </div>
                <p class="comment-text">{{ comment.content }}</p>
              </div>
            </div>
          </div>

          <div *ngIf="task.comments.length === 0" class="empty-comments">
            <div class="empty-icon">💬</div>
            <p>No comments yet. Be the first to add a comment!</p>
          </div>

          <!-- Add Comment Form -->
          <div class="add-comment">
            <textarea 
              class="comment-input" 
              placeholder="Add a comment..."
              rows="3">
            </textarea>
            <button class="btn btn-primary btn-sm">
              <span class="btn-icon">💬</span>
              Add Comment
            </button>
          </div>
        </div>

        <!-- Attachments -->
        <div class="attachments-section" *ngIf="task.attachments.length > 0">
          <h3 class="section-title">Attachments ({{ task.attachments.length }})</h3>
          
          <div class="attachments-list">
            <div 
              *ngFor="let attachment of task.attachments" 
              class="attachment-item"
              appHighlight>
              <div class="attachment-icon">📎</div>
              <div class="attachment-info">
                <span class="attachment-name">{{ attachment.originalName }}</span>
                <span class="attachment-meta">{{ attachment.size | number }} bytes • {{ attachment.uploadedAt | timeAgo }}</span>
              </div>
              <button class="btn btn-outline btn-sm">Download</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Loading State -->
    <div *ngIf="!(task$ | async)" class="loading-state">
      <div class="loading-spinner"></div>
      <p>Loading task details...</p>
    </div>
  `,
  styles: [`
    .task-detail-container {
      padding: var(--space-6);
      max-width: 1000px;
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
    
    .task-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: var(--space-6);
      background: var(--white);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-lg);
    }
    
    .task-info {
      display: flex;
      align-items: center;
      gap: var(--space-4);
    }
    
    .task-priority {
      width: 6px;
      height: 60px;
      border-radius: var(--radius-sm);
    }
    
    .task-title {
      color: var(--gray-900);
      margin-bottom: var(--space-2);
    }
    
    .task-badges {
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
    
    .task-overview {
      display: grid;
      grid-template-columns: 1fr 400px;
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
    
    .task-description {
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
      flex-direction: column;
      align-items: center;
      text-align: center;
      transition: all var(--transition-normal);
    }
    
    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: var(--shadow-lg);
    }
    
    .stat-icon {
      font-size: var(--font-size-xl);
      margin-bottom: var(--space-2);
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
    
    .task-details {
      display: flex;
      flex-direction: column;
      gap: var(--space-6);
    }
    
    .details-section,
    .tags-section,
    .comments-section,
    .attachments-section {
      background: var(--white);
      border-radius: var(--radius-xl);
      padding: var(--space-6);
      box-shadow: var(--shadow-md);
    }
    
    .section-title {
      color: var(--gray-900);
      margin-bottom: var(--space-6);
      padding-bottom: var(--space-3);
      border-bottom: 1px solid var(--gray-200);
    }
    
    .details-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: var(--space-4);
    }
    
    .detail-item {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }
    
    .detail-label {
      font-size: var(--font-size-sm);
      color: var(--gray-600);
      font-weight: 500;
    }
    
    .detail-value {
      font-size: var(--font-size-base);
      color: var(--gray-900);
    }
    
    .status-value {
      font-weight: 600;
    }
    
    .task-tags {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }
    
    .task-tag {
      background: var(--primary-light);
      color: var(--primary-dark);
      font-size: var(--font-size-sm);
      padding: var(--space-2) var(--space-4);
      border-radius: var(--radius-full);
      font-weight: 500;
    }
    
    .comments-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      margin-bottom: var(--space-6);
    }
    
    .comment-item {
      display: flex;
      gap: var(--space-3);
      padding: var(--space-4);
      background: var(--gray-50);
      border-radius: var(--radius-lg);
      transition: all var(--transition-fast);
    }
    
    .comment-avatar {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-full);
      flex-shrink: 0;
    }
    
    .comment-content {
      flex: 1;
    }
    
    .comment-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-2);
    }
    
    .comment-author {
      font-weight: 600;
      color: var(--gray-900);
      font-size: var(--font-size-sm);
    }
    
    .comment-date {
      font-size: var(--font-size-xs);
      color: var(--gray-500);
    }
    
    .comment-text {
      color: var(--gray-700);
      line-height: 1.5;
      margin: 0;
    }
    
    .empty-comments {
      text-align: center;
      padding: var(--space-8);
      color: var(--gray-600);
    }
    
    .empty-icon {
      font-size: 3rem;
      margin-bottom: var(--space-3);
    }
    
    .add-comment {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      padding-top: var(--space-4);
      border-top: 1px solid var(--gray-200);
    }
    
    .comment-input {
      width: 100%;
      padding: var(--space-4);
      border: 2px solid var(--gray-300);
      border-radius: var(--radius-lg);
      font-size: var(--font-size-base);
      font-family: inherit;
      resize: vertical;
      transition: all var(--transition-fast);
    }
    
    .comment-input:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
      outline: none;
    }
    
    .attachments-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }
    
    .attachment-item {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-4);
      background: var(--gray-50);
      border-radius: var(--radius-lg);
      transition: all var(--transition-fast);
    }
    
    .attachment-icon {
      font-size: var(--font-size-lg);
    }
    
    .attachment-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }
    
    .attachment-name {
      font-weight: 500;
      color: var(--gray-900);
    }
    
    .attachment-meta {
      font-size: var(--font-size-xs);
      color: var(--gray-600);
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
      .task-header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-4);
      }
      
      .header-actions {
        width: 100%;
        justify-content: center;
      }
      
      .task-overview {
        grid-template-columns: 1fr;
      }
      
      .overview-stats {
        grid-template-columns: 1fr;
      }
      
      .details-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class TaskDetailComponent implements OnInit {
  task$!: Observable<Task | undefined>;
  project$!: Observable<Project | undefined>;
  projectName = '';

  constructor(
    private route: ActivatedRoute,
    private taskService: TaskService,
    private projectService: ProjectService
  ) {}

  ngOnInit(): void {
    this.task$ = this.route.params.pipe(
      switchMap(params => this.taskService.getTaskById(params['id']))
    );

    // Get project name for display
    this.task$.subscribe(task => {
      if (task) {
        this.projectService.getProjectById(task.projectId).subscribe(project => {
          this.projectName = project?.name || 'Unknown Project';
        });
      }
    });
  }

  getProjectName(projectId: string): string {
    return this.projectName;
  }

  markAsCompleted(task: Task): void {
    this.taskService.updateTask(task.id, { status: TaskStatus.COMPLETED }).subscribe({
      next: () => {
        // Task updated successfully
      },
      error: (error) => {
        console.error('Failed to update task:', error);
      }
    });
  }
}