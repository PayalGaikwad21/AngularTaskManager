import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ProjectService } from '../../../services/project.service';
import { ProjectPriority } from '../../../models/project.model';
import { LoadingDirective } from '../../../directives/loading.directive';

@Component({
  selector: 'app-project-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, LoadingDirective],
  template: `
    <div class="project-create-container">
      <div class="page-header">
        <div class="header-nav">
          <button routerLink="/projects" class="btn btn-ghost">
            <span class="btn-icon">←</span>
            Back to Projects
          </button>
        </div>
        <div class="header-content">
          <h1 class="page-title">Create New Project</h1>
          <p class="page-subtitle">Set up a new project with team members and goals</p>
        </div>
      </div>

      <div class="create-form-container">
        <form [formGroup]="projectForm" (ngSubmit)="onSubmit()" class="project-form">
          
          <!-- Basic Information -->
          <div class="form-section">
            <h3 class="section-title">Basic Information</h3>
            
            <div class="form-row">
              <div class="form-group">
                <label for="name" class="form-label">Project Name *</label>
                <input
                  id="name"
                  type="text"
                  formControlName="name"
                  class="form-input"
                  [class.error]="projectForm.get('name')?.invalid && projectForm.get('name')?.touched"
                  placeholder="Enter project name">
                <div 
                  *ngIf="projectForm.get('name')?.invalid && projectForm.get('name')?.touched" 
                  class="error-message">
                  Project name is required
                </div>
              </div>

              <div class="form-group">
                <label for="priority" class="form-label">Priority *</label>
                <select
                  id="priority"
                  formControlName="priority"
                  class="form-select"
                  [class.error]="projectForm.get('priority')?.invalid && projectForm.get('priority')?.touched">
                  <option value="">Select priority</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
                <div 
                  *ngIf="projectForm.get('priority')?.invalid && projectForm.get('priority')?.touched" 
                  class="error-message">
                  Priority is required
                </div>
              </div>
            </div>

            <div class="form-group">
              <label for="description" class="form-label">Description *</label>
              <textarea
                id="description"
                formControlName="description"
                class="form-textarea"
                [class.error]="projectForm.get('description')?.invalid && projectForm.get('description')?.touched"
                placeholder="Describe your project goals and objectives..."
                rows="4">
              </textarea>
              <div 
                *ngIf="projectForm.get('description')?.invalid && projectForm.get('description')?.touched" 
                class="error-message">
                Description is required
              </div>
            </div>
          </div>

          <!-- Timeline & Budget -->
          <div class="form-section">
            <h3 class="section-title">Timeline & Budget</h3>
            
            <div class="form-row">
              <div class="form-group">
                <label for="startDate" class="form-label">Start Date *</label>
                <input
                  id="startDate"
                  type="date"
                  formControlName="startDate"
                  class="form-input"
                  [class.error]="projectForm.get('startDate')?.invalid && projectForm.get('startDate')?.touched">
                <div 
                  *ngIf="projectForm.get('startDate')?.invalid && projectForm.get('startDate')?.touched" 
                  class="error-message">
                  Start date is required
                </div>
              </div>

              <div class="form-group">
                <label for="endDate" class="form-label">End Date</label>
                <input
                  id="endDate"
                  type="date"
                  formControlName="endDate"
                  class="form-input">
              </div>
            </div>

            <div class="form-group">
              <label for="budget" class="form-label">Budget ($)</label>
              <input
                id="budget"
                type="number"
                formControlName="budget"
                class="form-input"
                placeholder="Enter budget amount"
                min="0">
            </div>
          </div>

          <!-- Customization -->
          <div class="form-section">
            <h3 class="section-title">Customization</h3>
            
            <div class="form-row">
              <div class="form-group">
                <label for="color" class="form-label">Project Color</label>
                <div class="color-picker">
                  <input
                    id="color"
                    type="color"
                    formControlName="color"
                    class="color-input">
                  <span class="color-preview" [style.background-color]="projectForm.get('color')?.value"></span>
                </div>
              </div>

              <div class="form-group">
                <label for="tags" class="form-label">Tags</label>
                <input
                  id="tags"
                  type="text"
                  formControlName="tags"
                  class="form-input"
                  placeholder="Enter tags separated by commas">
                <div class="form-help">Use tags to organize and filter your projects</div>
              </div>
            </div>
          </div>

          <!-- Form Actions -->
          <div class="form-actions">
            <button 
              type="button" 
              routerLink="/projects" 
              class="btn btn-outline">
              Cancel
            </button>
            <button 
              type="submit" 
              class="btn btn-primary"
              [appLoading]="isLoading"
              loadingText="Creating project..."
              [disabled]="projectForm.invalid || isLoading">
              Create Project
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
    .project-create-container {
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
    
    .project-form {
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
    
    .color-picker {
      display: flex;
      align-items: center;
      gap: var(--space-3);
    }
    
    .color-input {
      width: 50px;
      height: 40px;
      border: 2px solid var(--gray-300);
      border-radius: var(--radius-lg);
      cursor: pointer;
      padding: 0;
    }
    
    .color-preview {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-lg);
      border: 2px solid var(--gray-300);
      display: block;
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
export class ProjectCreateComponent {
  projectForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private projectService: ProjectService,
    private router: Router
  ) {
    this.projectForm = this.fb.group({
      name: ['', [Validators.required]],
      description: ['', [Validators.required]],
      priority: ['', [Validators.required]],
      startDate: ['', [Validators.required]],
      endDate: [''],
      budget: [''],
      color: ['#667eea'],
      tags: ['']
    });
  }

  onSubmit(): void {
    if (this.projectForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      
      const formValue = this.projectForm.value;
      const projectData = {
        name: formValue.name,
        description: formValue.description,
        priority: formValue.priority as ProjectPriority,
        startDate: new Date(formValue.startDate),
        endDate: formValue.endDate ? new Date(formValue.endDate) : undefined,
        budget: formValue.budget ? parseFloat(formValue.budget) : undefined,
        color: formValue.color,
        tags: formValue.tags ? formValue.tags.split(',').map((tag: string) => tag.trim()).filter((tag: string) => tag) : [],
        teamMembers: [] // Start with empty team, can be added later
      };

      this.projectService.createProject(projectData).subscribe({
        next: (project) => {
          this.isLoading = false;
          this.router.navigate(['/projects', project.id]);
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = error.message || 'Failed to create project. Please try again.';
        }
      });
    }
  }
}