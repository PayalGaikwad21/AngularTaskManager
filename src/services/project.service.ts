import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, delay, map, tap } from 'rxjs';
import { Project, CreateProjectRequest, UpdateProjectRequest, ProjectStatus, ProjectPriority, ProjectStats, ProjectFilters, ProjectRole, ProjectPermission } from '../models/project.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private readonly API_URL = 'https://jsonplaceholder.typicode.com';
  private projectsSubject = new BehaviorSubject<Project[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);

  public projects$ = this.projectsSubject.asObservable();
  public loading$ = this.loadingSubject.asObservable();

  private mockProjects: Project[] = [];

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    this.initializeMockData();
    this.loadProjects();
  }

  private initializeMockData(): void {
    const currentUser = this.authService.getCurrentUser();
    const userId = currentUser?.id || 'user-1';
    
    this.mockProjects = [
      {
        id: 'project-1',
        name: 'Task Management System',
        description: 'A comprehensive task management system with role-based access control and real-time collaboration features.',
        status: ProjectStatus.ACTIVE,
        priority: ProjectPriority.HIGH,
        ownerId: userId,
        teamMembers: [
          {
            id: 'member-1',
            projectId: 'project-1',
            userId: userId,
            role: ProjectRole.OWNER,
            permissions: [ProjectPermission.VIEW_TASKS, ProjectPermission.CREATE_TASKS, ProjectPermission.EDIT_TASKS, ProjectPermission.DELETE_TASKS, ProjectPermission.MANAGE_MEMBERS, ProjectPermission.EDIT_PROJECT],
            joinedAt: new Date(2025, 0, 1),
            user: {
              id: userId,
              email: 'john@example.com',
              firstName: 'John',
              lastName: 'Doe',
              role: currentUser?.role || 'user' as any,
              isActive: true,
              createdAt: new Date(),
              updatedAt: new Date()
            }
          }
        ],
        startDate: new Date(2025, 0, 1),
        endDate: new Date(2025, 2, 31),
        budget: 50000,
        spentBudget: 18500,
        progress: 65,
        tags: ['angular', 'typescript', 'web-development'],
        color: '#667eea',
        isArchived: false,
        createdAt: new Date(2024, 11, 15),
        updatedAt: new Date()
      },
      {
        id: 'project-2',
        name: 'E-commerce Platform',
        description: 'Modern e-commerce platform with advanced features like real-time inventory management and AI-powered recommendations.',
        status: ProjectStatus.PLANNING,
        priority: ProjectPriority.MEDIUM,
        ownerId: userId,
        teamMembers: [
          {
            id: 'member-2',
            projectId: 'project-2',
            userId: userId,
            role: ProjectRole.OWNER,
            permissions: [ProjectPermission.VIEW_TASKS, ProjectPermission.CREATE_TASKS, ProjectPermission.EDIT_TASKS, ProjectPermission.DELETE_TASKS, ProjectPermission.MANAGE_MEMBERS, ProjectPermission.EDIT_PROJECT],
            joinedAt: new Date(2025, 0, 5),
            user: {
              id: userId,
              email: 'john@example.com',
              firstName: 'John',
              lastName: 'Doe',
              role: currentUser?.role || 'user' as any,
              isActive: true,
              createdAt: new Date(),
              updatedAt: new Date()
            }
          }
        ],
        startDate: new Date(2025, 1, 1),
        endDate: new Date(2025, 5, 30),
        budget: 80000,
        spentBudget: 5000,
        progress: 15,
        tags: ['react', 'node.js', 'ecommerce'],
        color: '#764ba2',
        isArchived: false,
        createdAt: new Date(2024, 11, 20),
        updatedAt: new Date()
      },
      {
        id: 'project-3',
        name: 'Mobile App Development',
        description: 'Cross-platform mobile application for task management on the go.',
        status: ProjectStatus.COMPLETED,
        priority: ProjectPriority.LOW,
        ownerId: userId,
        teamMembers: [
          {
            id: 'member-3',
            projectId: 'project-3',
            userId: userId,
            role: ProjectRole.OWNER,
            permissions: [ProjectPermission.VIEW_TASKS, ProjectPermission.CREATE_TASKS, ProjectPermission.EDIT_TASKS, ProjectPermission.DELETE_TASKS, ProjectPermission.MANAGE_MEMBERS, ProjectPermission.EDIT_PROJECT],
            joinedAt: new Date(2024, 9, 1),
            user: {
              id: userId,
              email: 'john@example.com',
              firstName: 'John',
              lastName: 'Doe',
              role: currentUser?.role || 'user' as any,
              isActive: true,
              createdAt: new Date(),
              updatedAt: new Date()
            }
          }
        ],
        startDate: new Date(2024, 9, 1),
        endDate: new Date(2024, 11, 31),
        budget: 35000,
        spentBudget: 34200,
        progress: 100,
        tags: ['react-native', 'mobile', 'cross-platform'],
        color: '#4ade80',
        isArchived: false,
        createdAt: new Date(2024, 8, 15),
        updatedAt: new Date(2024, 11, 31)
      }
    ];
  }

  loadProjects(filters?: ProjectFilters): Observable<Project[]> {
    this.loadingSubject.next(true);
    
    return of(this.mockProjects).pipe(
      delay(600),
      map(projects => {
        if (filters) {
          return this.applyFilters(projects, filters);
        }
        return projects;
      }),
      tap(projects => {
        this.projectsSubject.next(projects);
        this.loadingSubject.next(false);
      })
    );
  }

  getProjectById(id: string): Observable<Project | undefined> {
    return of(this.mockProjects.find(project => project.id === id)).pipe(delay(300));
  }

  createProject(projectData: CreateProjectRequest): Observable<Project> {
    const currentUser = this.authService.getCurrentUser();
    
    const newProject: Project = {
      id: `project-${Date.now()}`,
      name: projectData.name,
      description: projectData.description,
      status: ProjectStatus.PLANNING,
      priority: projectData.priority,
      ownerId: currentUser?.id || '',
      teamMembers: [
        {
          id: `member-${Date.now()}`,
          projectId: `project-${Date.now()}`,
          userId: currentUser?.id || '',
          role: ProjectRole.OWNER,
          permissions: [ProjectPermission.VIEW_TASKS, ProjectPermission.CREATE_TASKS, ProjectPermission.EDIT_TASKS, ProjectPermission.DELETE_TASKS, ProjectPermission.MANAGE_MEMBERS, ProjectPermission.EDIT_PROJECT],
          joinedAt: new Date(),
          user: currentUser || undefined
        },
        ...projectData.teamMembers.map(member => ({
          id: `member-${Date.now()}-${Math.random()}`,
          projectId: `project-${Date.now()}`,
          userId: member.userId,
          role: member.role,
          permissions: member.permissions,
          joinedAt: new Date()
        }))
      ],
      startDate: projectData.startDate,
      endDate: projectData.endDate,
      budget: projectData.budget,
      spentBudget: 0,
      progress: 0,
      tags: projectData.tags,
      color: projectData.color,
      isArchived: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    return of(newProject).pipe(
      delay(500),
      tap(project => {
        this.mockProjects.unshift(project);
        this.projectsSubject.next([...this.mockProjects]);
      })
    );
  }

  updateProject(id: string, updates: UpdateProjectRequest): Observable<Project> {
    const projectIndex = this.mockProjects.findIndex(project => project.id === id);
    
    if (projectIndex === -1) {
      throw new Error('Project not found');
    }

    const updatedProject = {
      ...this.mockProjects[projectIndex],
      ...updates,
      updatedAt: new Date()
    };

    return of(updatedProject).pipe(
      delay(400),
      tap(project => {
        this.mockProjects[projectIndex] = project;
        this.projectsSubject.next([...this.mockProjects]);
      })
    );
  }

  deleteProject(id: string): Observable<boolean> {
    return of(true).pipe(
      delay(300),
      tap(() => {
        this.mockProjects = this.mockProjects.filter(project => project.id !== id);
        this.projectsSubject.next([...this.mockProjects]);
      })
    );
  }

  getProjectStats(): Observable<ProjectStats> {
    const projects = this.mockProjects;
    const now = new Date();
    
    const stats: ProjectStats = {
      total: projects.length,
      active: projects.filter(p => p.status === ProjectStatus.ACTIVE).length,
      completed: projects.filter(p => p.status === ProjectStatus.COMPLETED).length,
      onHold: projects.filter(p => p.status === ProjectStatus.ON_HOLD).length,
      cancelled: projects.filter(p => p.status === ProjectStatus.CANCELLED).length,
      overdue: projects.filter(p => p.endDate && new Date(p.endDate) < now && p.status !== ProjectStatus.COMPLETED).length,
      totalBudget: projects.reduce((sum, p) => sum + (p.budget || 0), 0),
      spentBudget: projects.reduce((sum, p) => sum + (p.spentBudget || 0), 0),
      averageProgress: Math.round(projects.reduce((sum, p) => sum + p.progress, 0) / projects.length)
    };

    return of(stats).pipe(delay(200));
  }

  private applyFilters(projects: Project[], filters: ProjectFilters): Project[] {
    return projects.filter(project => {
      if (filters.status && filters.status.length > 0 && !filters.status.includes(project.status)) {
        return false;
      }
      
      if (filters.priority && filters.priority.length > 0 && !filters.priority.includes(project.priority)) {
        return false;
      }
      
      if (filters.ownerId && filters.ownerId.length > 0 && !filters.ownerId.includes(project.ownerId)) {
        return false;
      }
      
      if (filters.tags && filters.tags.length > 0) {
        const hasMatchingTag = filters.tags.some(tag => project.tags.includes(tag));
        if (!hasMatchingTag) return false;
      }
      
      return true;
    });
  }
}