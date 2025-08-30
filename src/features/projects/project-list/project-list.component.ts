import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { Observable } from 'rxjs';
import { ProjectService } from '../../../services/project.service';
import { Project, ProjectStatus, ProjectPriority } from '../../../models/project.model';
import { StatusColorPipe } from '../../../pipes/status-color.pipe';
import { TimeAgoPipe } from '../../../pipes/time-ago.pipe';
import { HighlightDirective } from '../../../directives/highlight.directive';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, StatusColorPipe, TimeAgoPipe, HighlightDirective],
  template: `
    <div class="project-list-container">
      <div class="page-header">
        <div class="header-content">
          <h1 class="page-title">Projects</h1>
          <p class="page-subtitle">Manage and track your project progress</p>
        </div>
        <div class="header-actions">
          <button routerLink="/projects/create" class="btn btn-primary">
            <span class="btn-icon">➕</span>
            New Project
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
              <option value="planning">Planning</option>
              <option value="active">Active</option>
              <option value="on_hold">On Hold</option>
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
              <option value="critical">Critical</option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">Search</label>
            <input 
              type="text" 
              formControlName="search" 
              class="filter-input"
              placeholder="Search projects...">
          </div>

          <button type="button" (click)="clearFilters()" class="btn btn-outline btn-sm">
            Clear Filters
          </button>
        </form>
      </div>

      <!-- Projects Grid -->
      <div class="projects-grid" *ngIf="projects$ | async as projects">
        <div 
          *ngFor="let project of filteredProjects" 
          class="project-card"
          appHighlight
          [routerLink]="['/projects', project.id]">
          
          <div class="project-header">
            <div class="project-color" [style.background-color]="project.color"></div>
            <div class="project-meta">
              <span class="project-status" 
                    [style.color]="project.status | statusColor:'project'">
                {{ project.status | titlecase }}
              </span>
              <span class="project-priority" 
                    [style.color]="project.priority | statusColor:'priority'">
                {{ project.priority | titlecase }}
              </span>
            </div>
          </div>

          <div class="project-content">
            <h3 class="project-title">{{ project.name }}</h3>
            <p class="project-description">{{ project.description }}</p>
            
            <div class="project-progress">
              <div class="progress-header">
                <span class="progress-label">Progress</span>
                <span class="progress-value">{{ project.progress }}%</span>
              </div>
              <div class="progress-bar">
                <div class="progress-fill" 
                     [style.width.%]="project.progress"
                     [style.background-color]="project.color">
                </div>
              </div>
            </div>

            <div class="project-stats">
              <div class="stat-item">
                <span class="stat-icon">👥</span>
                <span class="stat-text">{{ project.teamMembers.length }} members</span>
              </div>
              <div class="stat-item" *ngIf="project.endDate">
                <span class="stat-icon">📅</span>
                <span class="stat-text">Due {{ project.endDate | date:'MMM d, y' }}</span>
              </div>
            </div>

            <div class="project-tags">
              <span *ngFor="let tag of project.tags" class="project-tag">
                {{ tag }}
              </span>
            </div>
          </div>

          <div class="project-footer">
            <div class="project-owner">
              <img [src]="project.owner?.avatar" [alt]="project.owner?.firstName" class="owner-avatar">
              <span class="owner-name">{{ project.owner?.firstName }} {{ project.owner?.lastName }}</span>
            </div>
            <span class="project-date">{{ project.updatedAt | timeAgo }}</span>
          </div>
        </div>

        <div *ngIf="filteredProjects.length === 0" class="empty-state">
          <div class="empty-icon">📁</div>
          <h3>No projects found</h3>
          <p *ngIf="hasActiveFilters">Try adjusting your filters or <a (click)="clearFilters()">clear all filters</a></p>
          <p *ngIf="!hasActiveFilters">Get started by <a routerLink="/projects/create">creating your first project</a></p>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="projectService.loading$ | async" class="loading-state">
        <div class="loading-spinner"></div>
        <p>Loading projects...</p>
      </div>
    </div>
  `,
  styles: [`
    .project-list-container {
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
      margin-bottom: var(--space-8);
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
    
    .projects-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: var(--space-6);
    }
    
    .project-card {
      background: var(--white);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-md);
      padding: var(--space-6);
      transition: all var(--transition-normal);
      cursor: pointer;
      text-decoration: none;
      color: inherit;
      display: block;
    }
    
    .project-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow-xl);
    }
    
    .project-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-4);
    }
    
    .project-color {
      width: 4px;
      height: 40px;
      border-radius: var(--radius-sm);
    }
    
    .project-meta {
      display: flex;
      gap: var(--space-3);
    }
    
    .project-status,
    .project-priority {
      font-size: var(--font-size-xs);
      font-weight: 600;
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-full);
      background: var(--gray-100);
    }
    
    .project-content {
      margin-bottom: var(--space-6);
    }
    
    .project-title {
      color: var(--gray-900);
      margin-bottom: var(--space-3);
      font-size: var(--font-size-lg);
    }
    
    .project-description {
      color: var(--gray-600);
      font-size: var(--font-size-sm);
      line-height: 1.5;
      margin-bottom: var(--space-4);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    
    .project-progress {
      margin-bottom: var(--space-4);
    }
    
    .progress-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: var(--space-2);
    }
    
    .progress-label {
      font-size: var(--font-size-sm);
      color: var(--gray-700);
      font-weight: 500;
    }
    
    .progress-value {
      font-size: var(--font-size-sm);
      font-weight: 600;
      color: var(--gray-900);
    }
    
    .progress-bar {
      height: 8px;
      background: var(--gray-200);
      border-radius: var(--radius-full);
      overflow: hidden;
    }
    
    .progress-fill {
      height: 100%;
      border-radius: var(--radius-full);
      transition: width var(--transition-normal);
    }
    
    .project-stats {
      display: flex;
      gap: var(--space-4);
      margin-bottom: var(--space-4);
    }
    
    .stat-item {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }
    
    .stat-icon {
      font-size: var(--font-size-sm);
    }
    
    .stat-text {
      font-size: var(--font-size-xs);
      color: var(--gray-600);
    }
    
    .project-tags {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }
    
    .project-tag {
      background: var(--gray-100);
      color: var(--gray-700);
      font-size: var(--font-size-xs);
      padding: var(--space-1) var(--space-2);
      border-radius: var(--radius-full);
    }
    
    .project-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: var(--space-4);
      border-top: 1px solid var(--gray-200);
    }
    
    .project-owner {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }
    
    .owner-avatar {
      width: 24px;
      height: 24px;
      border-radius: var(--radius-full);
    }
    
    .owner-name {
      font-size: var(--font-size-xs);
      color: var(--gray-700);
      font-weight: 500;
    }
    
    .project-date {
      font-size: var(--font-size-xs);
      color: var(--gray-500);
    }
    
    .empty-state {
      grid-column: 1 / -1;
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
      
      .projects-grid {
        grid-template-columns: 1fr;
      }
      
      .filters-form {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ProjectListComponent implements OnInit {
  projects$!: Observable<Project[]>;
  filterForm: FormGroup;
  filteredProjects: Project[] = [];
  allProjects: Project[] = [];

  constructor(
    public projectService: ProjectService,
    private fb: FormBuilder
  ) {
    this.filterForm = this.fb.group({
      status: [''],
      priority: [''],
      search: ['']
    });
  }

  ngOnInit(): void {
    this.projects$ = this.projectService.projects$;
    
    // Load projects
    this.projectService.loadProjects();
    
    // Subscribe to projects and form changes
    this.projects$.subscribe(projects => {
      this.allProjects = projects;
      this.applyFilters();
    });
    
    this.filterForm.valueChanges.subscribe(() => {
      this.applyFilters();
    });
  }

  applyFilters(): void {
    const filters = this.filterForm.value;
    
    this.filteredProjects = this.allProjects.filter(project => {
      // Status filter
      if (filters.status && project.status !== filters.status) {
        return false;
      }
      
      // Priority filter
      if (filters.priority && project.priority !== filters.priority) {
        return false;
      }
      
      // Search filter
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        return project.name.toLowerCase().includes(searchTerm) ||
               project.description.toLowerCase().includes(searchTerm) ||
               project.tags.some(tag => tag.toLowerCase().includes(searchTerm));
      }
      
      return true;
    });
  }

  clearFilters(): void {
    this.filterForm.reset();
  }

  get hasActiveFilters(): boolean {
    const filters = this.filterForm.value;
    return filters.status || filters.priority || filters.search;
  }
}