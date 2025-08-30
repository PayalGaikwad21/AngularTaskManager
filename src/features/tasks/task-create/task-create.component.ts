import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import { TaskService } from '../../../services/task.service';
import { ProjectService } from '../../../services/project.service';
import { TaskPriority } from '../../../models/task.model';
import { Project } from '../../../models/project.model';
import { LoadingDirective } from '../../../directives/loading.directive';

@Component({
  selector: 'app-task-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, LoadingDirective],
  template: `
    <div class="task-create-container">
      <div class="page-header">
        <div class="header-nav">
          <button routerLink="/tasks" class="btn btn-ghost">
            <span class="btn-icon">←</span>
            Back to Tasks
          </button>
        </div>
        <div class="header-content">
          <h1 class="page-title">Create New Task</h1>
          <p class="page-subtitle">Add a new task to track your work</p>
        </div>
      </div>

      <div class="create-form-container">
        <form [formGroup]="taskForm" (ngSubmit)="onSubmit()" class="task-form">
          
          <!-- Basic Information -->
          <div class="form-section">
            <h3 class="section-title">Task Details</h3>
            
            <div class="form-group">
              <label for="title" class="form-label">Task Title *</label>
              <input
                id="title"
                type="text"
                formControlName="title"
                class="form-input"
                [class.error]="taskForm.get('title')?.invalid && taskForm.get('title')?.touched"
                placeholder="Enter task title">
              <div 
                *ngIf="taskForm.get('title')?.invalid && taskForm.get('title')?.touched" 
                class="error-message">
                Task title is required
              </div>
            </div>

            <div class="form-group">
              <label for="description" class="form-label">Description *</label>
              <textarea
                id="description"
                formControlName="description"
                class="form-textarea"
                [class.error]="taskForm.get('description')?.invalid && taskForm.get('description')?.touched"
                placeholder="Describe what needs to be done..."
                rows="4">
              </textarea>
              <div 
                *ngIf="taskForm.get('description')?.invalid && taskForm.get('description')?.touched" 
                class="error-message">
                Description is required
              </div>
            </div>
          </div>

          <!-- Assignment & Priority -->
          <div class="form-section">
            <h3 class="section-title">Assignment & Priority</h3>
            
            <div class="form-row">
              <div class="form-group">
                <label for="projectId" class="form-label">Project *</label>
                <select
                  id="projectId"
                  formControlName="projectId"
                  class="form-select"
                  [class.error]="taskForm.get('projectId')?.invalid && taskForm.get('projectId')?.touched">
                  <option value="">Select a project</option>
                  <option *ngFor="let project of projects$ | async" [value]="project.id">
                    {{ project.name }}
                  </option>
                </select>
                <div 
                  *ngIf="taskForm.get('projectId')?.invalid && taskForm.get('projectId')?.touched" 
                  class="error-message">
                  Project is required
                </div>
              </div>

              <div class="form-group">
                <label for="priority" class="form-label">Priority *</label>
                <select
                  id="priority"
                  formControlName="priority"
                  class="form-select"
                  [class.error]="taskForm.get('priority')?.invalid && taskForm.get('priority')?.touched">
                  <option value="">Select priority</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
                <div 
                  *ngIf="taskForm.get('priority')?.invalid && taskForm.get('priority')?.touched" 
                  class="error-message">
                  Priority is required
                </div>
              </div>
            </div>
          </div>

          <!-- Timeline & Estimation -->
          <div class="form-section">
            <h3 class="section-title">Timeline & Estimation</h3>
            
            <div class="form-row">
              <div class="form-group">
                <label for="dueDate" class="form-label">Due Date</label>
                <input
                  id="dueDate"
                  type="date"
                  formControlName="dueDate"
                  class="form-input">
                <div class="form-help">Optional: Set a deadline for this task</div>
              </div>

              <div class="form-group">
                <label for="estimatedHours" class="form-label">Estimated Hours</label>
                <input
                  id="estimatedHours"
                  type="number"
                  formControlName="estimatedHours"
                  class="form-input"
                  placeholder="Enter estimated hours"
                  min="0"
                  step="0.5">
                <div class="form-help">How long do you think this will take?</div>
              </div>
            </div>
          </div>

          <!-- Tags -->
          <div class="form-section">
            <h3 class="section-title">Organization</h3>
            
            <div class="form-group">
              <label for="tags" class="form-label">Tags</label>
              <input
                id="tags"
                type="text"
                formControlName="tags"
                class="form-input"
                placeholder="Enter tags separated by commas">
              <div class="form-help">Use tags to organize and categorize your tasks</div>
            </div>
          </div>

          <!-- Form Actions -->
          <div class="form-actions">
            <button 
              type="button" 
              routerLink="/tasks" 
              class="btn btn-outline">
              Cancel
            </button>
            <button 
              type="submit" 
              class="btn btn-primary"
              [appLoading]="isLoading"
              loadingText="Creating task..."
              [disabled]="taskForm.invalid || isLoading">
              Create Task
            </button>
          </div>

          <div *ngIf="errorMessage" class="error-alert">
            {{ errorMessage }}
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .task-create-container {
      padding: var(--space-6);
      max-width: 800px;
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
    
    .header-content h1 {
      color: var(--gray-900);
      margin-bottom: var(--space-2);
    }
    
    .page-subtitle {
      color: var(--gray-600);
      margin: 0;
    }
    
    .create-form-container {
      background: var(--white);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-lg);
      padding: var(--space-8);
    }
    
    .task-form {
      display: flex;
      flex-direction: column;
      gap: var(--space-8);
    }
    
    .form-section {
      border-bottom: 1px solid var(--gray-200);
      padding-bottom: var(--space-6);
    }
    
    .form-section:last-of-type {
      border-bottom: none;
      padding-bottom: 0;
    }
    
    .section-title {
      color: var(--gray-900);
      font-size: var(--font-size-lg);
      margin-bottom: var(--space-6);
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }
    
    .section-title::before {
      content: '';
      width: 4px;
      height: 20px;
      background: linear-gradient(135deg, var(--primary), var(--secondary));
      border-radius: var(--radius-sm);
    }
    
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: var(--space-6);
    }
    
    .form-group {
      display: flex;
      flex-direction: column;
    }
    
    .form-label {
      font-size: var(--font-size-sm);
      font-weight: 500;
      color: var(--gray-700);
      margin-bottom: var(--space-2);
    }
    
    .form-input,
    .form-select,
    .form-textarea {
      padding: var(--space-4);
      border: 2px solid var(--gray-300);
      border-radius: var(--radius-lg);
      font-size: var(--font-size-base);
      transition: all var(--transition-fast);
      font-family: inherit;
    }
    
    .form-input:focus,
    .form-select:focus,
    .form-textarea:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
      outline: none;
    }
    
    .form-input.error,
    .form-select.error,
    .form-textarea.error {
      border-color: var(--error);
    }
    
    .form-textarea {
      resize: vertical;
      min-height: 100px;
    }
    
    .error-message {
      color: var(--error);
      font-size: var(--font-size-sm);
      margin-top: var(--space-2);
    }
    
    .form-help {
      color: var(--gray-500);
      font-size: var(--font-size-xs);
      margin-top: var(--space-1);
    }
    
    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: var(--space-4);
      padding-top: var(--space-6);
      border-top: 1px solid var(--gray-200);
    }
    
    .error-alert {
      background: var(--error-light);
      color: var(--error-dark);
      padding: var(--space-4);
      border-radius: var(--radius-lg);
      margin-top: var(--space-4);
      text-align: center;
      font-size: var(--font-size-sm);
    }
    
    @media (max-width: 768px) {
      .form-row {
        grid-template-columns: 1fr;
      }
      
      .form-actions {
        flex-direction: column-reverse;
      }
      
      .form-actions .btn {
        width: 100%;
      }
    }
  `]
})
export class TaskCreateComponent implements OnInit {
  taskForm: FormGroup;
  projects$!: Observable<Project[]>;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private taskService: TaskService,
    private projectService: ProjectService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.taskForm = this.fb.group({
      title: ['', [Validators.required]],
      description: ['', [Validators.required]],
      projectId: ['', [Validators.required]],
      priority: ['', [Validators.required]],
      dueDate: [''],
      estimatedHours: [''],
      tags: ['']
    });
  }

  ngOnInit(): void {
    this.projects$ = this.projectService.projects$;
    this.projectService.loadProjects();

    // Check if projectId is provided in query params
    this.route.queryParams.subscribe(params => {
      if (params['projectId']) {
        this.taskForm.patchValue({ projectId: params['projectId'] });
      }
    });
  }

  onSubmit(): void {
    if (this.taskForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      
      const formValue = this.taskForm.value;
      const taskData = {
        title: formValue.title,
        description: formValue.description,
        projectId: formValue.projectId,
        priority: formValue.priority as TaskPriority,
        dueDate: formValue.dueDate ? new Date(formValue.dueDate) : undefined,
        estimatedHours: formValue.estimatedHours ? parseFloat(formValue.estimatedHours) : undefined,
        tags: formValue.tags ? formValue.tags.split(',').map((tag: string) => tag.trim()).filter((tag: string) => tag) : []
      };

      this.taskService.createTask(taskData).subscribe({
        next: (task) => {
          this.isLoading = false;
          this.router.navigate(['/tasks', task.id]);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.message || 'Failed to create task. Please try again.';
        }
      });
    }
  }
}