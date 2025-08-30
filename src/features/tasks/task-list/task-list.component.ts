import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { Observable } from 'rxjs';
import { TaskService } from '../../../services/task.service';
import { ProjectService } from '../../../services/project.service';
import { Task, TaskStatus, TaskPriority } from '../../../models/task.model';
import { Project } from '../../../models/project.model';
import { StatusColorPipe } from '../../../pipes/status-color.pipe';
import { TimeAgoPipe } from '../../../pipes/time-ago.pipe';
import { HighlightDirective } from '../../../directives/highlight.directive';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, StatusColorPipe, TimeAgoPipe, HighlightDirective],
  template: `
    <div class="task-list-container">
      <div class="page-header">
        <div class="header-content">
          <h1 class="page-title">My Tasks</h1>
          <p class="page-subtitle">Manage and track your task progress</p>
        </div>
        <div class="header-actions">
          <button routerLink="/tasks/create" class="btn btn-primary">
            <span class="btn-icon">➕</span>
            New Task
          </button>
        </div>
      </div>

      <!-- Filters -->
      <div class="filters-section">
        <form [formGroup]="filterForm" class="filters-form">
          <div class="filter-group">
            <label class="filter-label">Status</label>
            <select formControlName="status" class="filter-select">
              <option value="">All Status</option>
              <option value="todo">To Do</option>
              <option value="in_progress">In Progress</option>
              <option value="in_review">In Review</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">Priority</label>
            <select formControlName="priority" class="filter-select">
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">Project</label>
            <select formControlName="project" class="filter-select">
              <option value="">All Projects</option>
              <option *ngFor="let project of projects$ | async" [value]="project.id">
                {{ project.name }}
              </option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">Search</label>
            <input 
              type="text" 
              formControlName="search" 
              class="filter-input"
              placeholder="Search tasks...">
          </div>

          <button type="button" (click)="clearFilters()" class="btn btn-outline btn-sm">
            Clear Filters
          </button>
        </form>
      </div>

      <!-- Task Stats -->
      <div class="task-stats" *ngIf="taskStats$ | async as stats">
        <div class="stat-card" appHighlight="var(--gray-light)">
          <div class="stat-icon">📋</div>
          <div class="stat-content">
            <div class="stat-number">{{ stats.total }}</div>
            <div class="stat-label">Total</div>
          </div>
        </div>

        <div class="stat-card" appHighlight="var(--warning-light)">
          <div class="stat-icon">⏳</div>
          <div class="stat-content">
            <div class="stat-number">{{ stats.inProgress }}</div>
            <div class="stat-label">In Progress</div>
          </div>
        </div>

        <div class="stat-card" appHighlight="var(--success-light)">
          <div class="stat-icon">✅</div>
          <div class="stat-content">
            <div class="stat-number">{{ stats.completed }}</div>
            <div class="stat-label">Completed</div>
          </div>
        </div>

        <div class="stat-card" appHighlight="var(--error-light)">
          <div class="stat-icon">⚠️</div>
          <div class="stat-content">
            <div class="stat-number">{{ stats.overdue }}</div>
            <div class="stat-label">Overdue</div>
          </div>
        </div>
      </div>

      <!-- Tasks List -->
      <div class="tasks-container">
        <div class="tasks-list" *ngIf="tasks$ | async as tasks">
          <div 
            *ngFor="let task of filteredTasks" 
            class="task-item"
            appHighlight
            [routerLink]="['/tasks', task.id]">
            
            <div class="task-priority" 
                 [style.background-color]="task.priority | statusColor:'priority'">
            </div>

            <div class="task-content">
              <div class="task-header">
                <h3 class="task-title">{{ task.title }}</h3>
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

              <p class="task-description">{{ task.description }}</p>

              <div class="task-meta">
                <div class="meta-item" *ngIf="task.dueDate">
                  <span class="meta-icon">📅</span>
                  <span class="meta-text">Due {{ task.dueDate | date:'MMM d, y' }}</span>
                </div>
                <div class="meta-item" *ngIf="task.estimatedHours">
                  <span class="meta-icon">⏱️</span>
                  <span class="meta-text">{{ task.estimatedHours }}h estimated</span>
                </div>
                <div class="meta-item">
                  <span class="meta-icon">📁</span>
                  <span class="meta-text">{{ getProjectName(task.projectId) }}</span>
                </div>
              </div>

              <div class="task-tags" *ngIf="task.tags.length > 0">
                <span *ngFor="let tag of task.tags" class="task-tag">
                  {{ tag }}
                </span>
              </div>
            </div>

            <div class="task-actions">
              <div class="task-date">{{ task.updatedAt | timeAgo }}</div>
              <div class="action-buttons">
                <button 
                  *ngIf="task.status !== 'completed'" 
                  class="action-btn complete-btn"
                  (click)="markAsCompleted(task, $event)">
                  ✓
                </button>
                <button class="action-btn edit-btn">
                  ✏️
                </button>
              </div>
            </div>
          </div>

          <div *ngIf="filteredTasks.length === 0" class="empty-state">
            <div class="empty-icon">📝</div>
            <h3>No tasks found</h3>
            <p *ngIf="hasActiveFilters">Try adjusting your filters or <a (click)="clearFilters()">clear all filters</a></p>
            <p *ngIf="!hasActiveFilters">Get started by <a routerLink="/tasks/create">creating your first task</a></p>
          </div>
        </div>

        <!-- Loading State -->
        <div *ngIf="taskService.loading$ | async" class="loading-state">
          <div class="loading-spinner"></div>
          <p>Loading tasks...</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .task-list-container {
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
    
    .task-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: var(--space-4);
      margin-bottom: var(--space-6);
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
    
    .stat-number {
      font-size: var(--font-size-xl);
      font-weight: 700;
      color: var(--gray-900);
      margin-bottom: var(--space-1);
    }
    
    .stat-label {
      font-size: var(--font-size-xs);
      color: var(--gray-600);
    }
    
    .tasks-container {
      background: var(--white);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-md);
      overflow: hidden;
    }
    
    .tasks-list {
      display: flex;
      flex-direction: column;
    }
    
    .task-item {
      display: flex;
      align-items: center;
      gap: var(--space-4);
      padding: var(--space-6);
      border-bottom: 1px solid var(--gray-200);
      transition: all var(--transition-fast);
      cursor: pointer;
      text-decoration: none;
      color: inherit;
    }
    
    .task-item:hover {
      background: var(--gray-50);
    }
    
    .task-item:last-child {
      border-bottom: none;
    }
    
    .task-priority {
      width: 4px;
      height: 60px;
      border-radius: var(--radius-sm);
      flex-shrink: 0;
    }
    
    .task-content {
      flex: 1;
      min-width: 0;
    }
    
    .task-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-2);
    }
    
    .task-title {
      color: var(--gray-900);
      font-size: var(--font-size-lg);
      margin: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    
    .task-badges {
      display: flex;
      gap: var(--space-2);
      flex-shrink: 0;
    }
    
    .status-badge,
    .priority-badge {
      font-size: var(--font-size-xs);
      font-weight: 600;
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-full);
      background: var(--gray-100);
    }
    
    .task-description {
      color: var(--gray-600);
      font-size: var(--font-size-sm);
      line-height: 1.5;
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
    
    .meta-item {
      display: flex;
      align-items: center;
      gap: var(--space-1);
    }
    
    .meta-icon {
      font-size: var(--font-size-sm);
    }
    
    .meta-text {
      font-size: var(--font-size-xs);
      color: var(--gray-600);
    }
    
    .task-tags {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }
    
    .task-tag {
      background: var(--gray-100);
      color: var(--gray-700);
      font-size: var(--font-size-xs);
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-sm);
    }
    
    .task-actions {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: var(--space-2);
      flex-shrink: 0;
    }
    
    .task-date {
      font-size: var(--font-size-xs);
      color: var(--gray-500);
    }
    
    .action-buttons {
      display: flex;
      gap: var(--space-2);
    }
    
    .action-btn {
      width: 32px;
      height: 32px;
      border: none;
      border-radius: var(--radius-md);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: var(--font-size-sm);
      transition: all var(--transition-fast);
    }
    
    .complete-btn {
      background: var(--success-light);
      color: var(--success-dark);
    }
    
    .complete-btn:hover {
      background: var(--success);
      color: var(--white);
    }
    
    .edit-btn {
      background: var(--gray-200);
      color: var(--gray-700);
    }
    
    .edit-btn:hover {
      background: var(--primary);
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
      .page-header {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-4);
      }
      
      .task-stats {
        grid-template-columns: repeat(2, 1fr);
      }
      
      .filters-form {
        grid-template-columns: 1fr;
      }
      
      .task-item {
        flex-direction: column;
        align-items: flex-start;
        gap: var(--space-3);
      }
      
      .task-actions {
        width: 100%;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
      }
    }
  `]
})
export class TaskListComponent implements OnInit {
  tasks$!: Observable<Task[]>;
  projects$!: Observable<Project[]>;
  taskStats$!: Observable<any>;
  filterForm: FormGroup;
  filteredTasks: Task[] = [];
  allTasks: Task[] = [];
  allProjects: Project[] = [];

  constructor(
    public taskService: TaskService,
    private projectService: ProjectService,
    private fb: FormBuilder
  ) {
    this.filterForm = this.fb.group({
      status: [''],
      priority: [''],
      project: [''],
      search: ['']
    });
  }

  ngOnInit(): void {
    this.tasks$ = this.taskService.tasks$;
    this.projects$ = this.projectService.projects$;
    this.taskStats$ = this.taskService.getTaskStats();
    
    // Load data
    this.taskService.loadTasks();
    this.projectService.loadProjects();
    
    // Subscribe to data changes
    this.tasks$.subscribe(tasks => {
      this.allTasks = tasks;
      this.applyFilters();
    });
    
    this.projects$.subscribe(projects => {
      this.allProjects = projects;
    });
    
    this.filterForm.valueChanges.subscribe(() => {
      this.applyFilters();
    });
  }

  applyFilters(): void {
    const filters = this.filterForm.value;
    
    this.filteredTasks = this.allTasks.filter(task => {
      // Status filter
      if (filters.status && task.status !== filters.status) {
        return false;
      }
      
      // Priority filter
      if (filters.priority && task.priority !== filters.priority) {
        return false;
      }
      
      // Project filter
      if (filters.project && task.projectId !== filters.project) {
        return false;
      }
      
      // Search filter
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        return task.title.toLowerCase().includes(searchTerm) ||
               task.description.toLowerCase().includes(searchTerm) ||
               task.tags.some(tag => tag.toLowerCase().includes(searchTerm));
      }
      
      return true;
    });
  }

  clearFilters(): void {
    this.filterForm.reset();
  }

  get hasActiveFilters(): boolean {
    const filters = this.filterForm.value;
    return filters.status || filters.priority || filters.project || filters.search;
  }

  getProjectName(projectId: string): string {
    const project = this.allProjects.find(p => p.id === projectId);
    return project?.name || 'Unknown Project';
  }

  markAsCompleted(task: Task, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    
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