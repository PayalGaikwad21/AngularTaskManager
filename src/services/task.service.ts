import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, delay, map, tap } from 'rxjs';
import { Task, CreateTaskRequest, UpdateTaskRequest, TaskStatus, TaskPriority, TaskStats, TaskFilters } from '../models/task.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private readonly API_URL = 'https://jsonplaceholder.typicode.com';
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);

  public tasks$ = this.tasksSubject.asObservable();
  public loading$ = this.loadingSubject.asObservable();

  private mockTasks: Task[] = [];

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    this.initializeMockData();
    this.loadTasks();
  }

  private initializeMockData(): void {
    const currentUser = this.authService.getCurrentUser();
    const userId = currentUser?.id || 'user-1';
    
    this.mockTasks = [
      {
        id: 'task-1',
        title: 'Design User Interface',
        description: 'Create wireframes and mockups for the new dashboard',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.HIGH,
        projectId: 'project-1',
        assigneeId: userId,
        createdById: userId,
        dueDate: new Date(2025, 0, 25),
        estimatedHours: 40,
        actualHours: 15,
        tags: ['design', 'ui', 'dashboard'],
        attachments: [],
        comments: [
          {
            id: 'comment-1',
            taskId: 'task-1',
            userId: userId,
            content: 'Working on the initial wireframes. Should have something to review by end of week.',
            createdAt: new Date(),
            updatedAt: new Date(),
            user: {
              firstName: 'John',
              lastName: 'Doe',
              avatar: 'https://ui-avatars.com/api/?name=John Doe&background=667eea&color=fff'
            }
          }
        ],
        createdAt: new Date(2025, 0, 10),
        updatedAt: new Date()
      },
      {
        id: 'task-2',
        title: 'Implement Authentication',
        description: 'Set up user authentication with JWT tokens',
        status: TaskStatus.COMPLETED,
        priority: TaskPriority.URGENT,
        projectId: 'project-1',
        assigneeId: userId,
        createdById: userId,
        dueDate: new Date(2025, 0, 20),
        completedAt: new Date(2025, 0, 18),
        estimatedHours: 24,
        actualHours: 26,
        tags: ['backend', 'auth', 'security'],
        attachments: [],
        comments: [],
        createdAt: new Date(2025, 0, 8),
        updatedAt: new Date(2025, 0, 18)
      },
      {
        id: 'task-3',
        title: 'Database Schema Design',
        description: 'Design and implement the database schema for the application',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        projectId: 'project-2',
        assigneeId: userId,
        createdById: userId,
        dueDate: new Date(2025, 0, 30),
        estimatedHours: 16,
        tags: ['database', 'schema', 'backend'],
        attachments: [],
        comments: [],
        createdAt: new Date(2025, 0, 12),
        updatedAt: new Date()
      },
      {
        id: 'task-4',
        title: 'Write Unit Tests',
        description: 'Create comprehensive unit tests for core functionality',
        status: TaskStatus.IN_REVIEW,
        priority: TaskPriority.LOW,
        projectId: 'project-1',
        assigneeId: userId,
        createdById: userId,
        dueDate: new Date(2025, 1, 5),
        estimatedHours: 32,
        actualHours: 20,
        tags: ['testing', 'quality', 'automation'],
        attachments: [],
        comments: [],
        createdAt: new Date(2025, 0, 15),
        updatedAt: new Date()
      },
      {
        id: 'task-5',
        title: 'Performance Optimization',
        description: 'Optimize application performance and loading times',
        status: TaskStatus.TODO,
        priority: TaskPriority.HIGH,
        projectId: 'project-2',
        assigneeId: userId,
        createdById: userId,
        dueDate: new Date(2025, 1, 15),
        estimatedHours: 20,
        tags: ['performance', 'optimization', 'frontend'],
        attachments: [],
        comments: [],
        createdAt: new Date(2025, 0, 20),
        updatedAt: new Date()
      }
    ];
  }

  loadTasks(filters?: TaskFilters): Observable<Task[]> {
    this.loadingSubject.next(true);
    
    return of(this.mockTasks).pipe(
      delay(800), // Simulate network delay
      map(tasks => {
        if (filters) {
          return this.applyFilters(tasks, filters);
        }
        return tasks;
      }),
      tap(tasks => {
        this.tasksSubject.next(tasks);
        this.loadingSubject.next(false);
      })
    );
  }

  getTaskById(id: string): Observable<Task | undefined> {
    return of(this.mockTasks.find(task => task.id === id)).pipe(delay(300));
  }

  getTasksByProject(projectId: string): Observable<Task[]> {
    return of(this.mockTasks.filter(task => task.projectId === projectId)).pipe(delay(300));
  }

  createTask(taskData: CreateTaskRequest): Observable<Task> {
    const currentUser = this.authService.getCurrentUser();
    
    const newTask: Task = {
      id: `task-${Date.now()}`,
      title: taskData.title,
      description: taskData.description,
      status: TaskStatus.TODO,
      priority: taskData.priority,
      projectId: taskData.projectId,
      assigneeId: taskData.assigneeId || currentUser?.id || '',
      createdById: currentUser?.id || '',
      dueDate: taskData.dueDate,
      estimatedHours: taskData.estimatedHours,
      tags: taskData.tags,
      attachments: [],
      comments: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    return of(newTask).pipe(
      delay(500),
      tap(task => {
        this.mockTasks.unshift(task);
        this.tasksSubject.next([...this.mockTasks]);
      })
    );
  }

  updateTask(id: string, updates: UpdateTaskRequest): Observable<Task> {
    const taskIndex = this.mockTasks.findIndex(task => task.id === id);
    
    if (taskIndex === -1) {
      throw new Error('Task not found');
    }

    const updatedTask = {
      ...this.mockTasks[taskIndex],
      ...updates,
      updatedAt: new Date(),
      ...(updates.status === TaskStatus.COMPLETED && { completedAt: new Date() })
    };

    return of(updatedTask).pipe(
      delay(400),
      tap(task => {
        this.mockTasks[taskIndex] = task;
        this.tasksSubject.next([...this.mockTasks]);
      })
    );
  }

  deleteTask(id: string): Observable<boolean> {
    return of(true).pipe(
      delay(300),
      tap(() => {
        this.mockTasks = this.mockTasks.filter(task => task.id !== id);
        this.tasksSubject.next([...this.mockTasks]);
      })
    );
  }

  getTaskStats(): Observable<TaskStats> {
    const tasks = this.mockTasks;
    const now = new Date();
    const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
    
    const stats: TaskStats = {
      total: tasks.length,
      todo: tasks.filter(t => t.status === TaskStatus.TODO).length,
      inProgress: tasks.filter(t => t.status === TaskStatus.IN_PROGRESS).length,
      inReview: tasks.filter(t => t.status === TaskStatus.IN_REVIEW).length,
      completed: tasks.filter(t => t.status === TaskStatus.COMPLETED).length,
      cancelled: tasks.filter(t => t.status === TaskStatus.CANCELLED).length,
      overdue: tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== TaskStatus.COMPLETED).length,
      completedThisWeek: tasks.filter(t => t.completedAt && new Date(t.completedAt) >= weekStart).length,
      averageCompletionTime: this.calculateAverageCompletionTime(tasks)
    };

    return of(stats).pipe(delay(200));
  }

  private applyFilters(tasks: Task[], filters: TaskFilters): Task[] {
    return tasks.filter(task => {
      if (filters.status && filters.status.length > 0 && !filters.status.includes(task.status)) {
        return false;
      }
      
      if (filters.priority && filters.priority.length > 0 && !filters.priority.includes(task.priority)) {
        return false;
      }
      
      if (filters.assigneeId && filters.assigneeId.length > 0 && !filters.assigneeId.includes(task.assigneeId)) {
        return false;
      }
      
      if (filters.projectId && filters.projectId.length > 0 && !filters.projectId.includes(task.projectId)) {
        return false;
      }
      
      if (filters.tags && filters.tags.length > 0) {
        const hasMatchingTag = filters.tags.some(tag => task.tags.includes(tag));
        if (!hasMatchingTag) return false;
      }
      
      if (filters.dueDateFrom && task.dueDate && new Date(task.dueDate) < filters.dueDateFrom) {
        return false;
      }
      
      if (filters.dueDateTo && task.dueDate && new Date(task.dueDate) > filters.dueDateTo) {
        return false;
      }
      
      return true;
    });
  }

  private calculateAverageCompletionTime(tasks: Task[]): number {
    const completedTasks = tasks.filter(t => t.completedAt && t.actualHours);
    if (completedTasks.length === 0) return 0;
    
    const totalHours = completedTasks.reduce((sum, task) => sum + (task.actualHours || 0), 0);
    return Math.round(totalHours / completedTasks.length);
  }
}