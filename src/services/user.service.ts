import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, delay, map, tap } from 'rxjs';
import { User, UserActivity, UserStats, UserRole, UserProfile } from '../models/user.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly API_URL = 'https://jsonplaceholder.typicode.com';
  private usersSubject = new BehaviorSubject<User[]>([]);
  private activitiesSubject = new BehaviorSubject<UserActivity[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);

  public users$ = this.usersSubject.asObservable();
  public activities$ = this.activitiesSubject.asObservable();
  public loading$ = this.loadingSubject.asObservable();

  private mockUsers: User[] = [];
  private mockActivities: UserActivity[] = [];

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {
    this.initializeMockData();
    this.loadUsers();
  }

  private initializeMockData(): void {
    // Mock users data
    this.mockUsers = [
      {
        id: 'user-1',
        email: 'john.doe@taskmanager.com',
        firstName: 'John',
        lastName: 'Doe',
        role: UserRole.USER,
        avatar: 'https://ui-avatars.com/api/?name=John Doe&background=667eea&color=fff',
        isActive: true,
        lastLoginAt: new Date(),
        createdAt: new Date(2024, 10, 15),
        updatedAt: new Date()
      },
      {
        id: 'user-2',
        email: 'jane.smith@taskmanager.com',
        firstName: 'Jane',
        lastName: 'Smith',
        role: UserRole.USER,
        avatar: 'https://ui-avatars.com/api/?name=Jane Smith&background=764ba2&color=fff',
        isActive: true,
        lastLoginAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
        createdAt: new Date(2024, 10, 20),
        updatedAt: new Date()
      },
      {
        id: 'user-3',
        email: 'mike.johnson@taskmanager.com',
        firstName: 'Mike',
        lastName: 'Johnson',
        role: UserRole.USER,
        avatar: 'https://ui-avatars.com/api/?name=Mike Johnson&background=4ade80&color=fff',
        isActive: false,
        lastLoginAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
        createdAt: new Date(2024, 9, 10),
        updatedAt: new Date()
      },
      {
        id: 'user-4',
        email: 'sarah.wilson@taskmanager.com',
        firstName: 'Sarah',
        lastName: 'Wilson',
        role: UserRole.USER,
        avatar: 'https://ui-avatars.com/api/?name=Sarah Wilson&background=f093fb&color=fff',
        isActive: true,
        lastLoginAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
        createdAt: new Date(2024, 11, 1),
        updatedAt: new Date()
      },
      {
        id: 'admin-1',
        email: 'admin@taskmanager.com',
        firstName: 'Admin',
        lastName: 'User',
        role: UserRole.ADMIN,
        avatar: 'https://ui-avatars.com/api/?name=Admin User&background=ef4444&color=fff',
        isActive: true,
        lastLoginAt: new Date(),
        createdAt: new Date(2024, 8, 1),
        updatedAt: new Date()
      }
    ];

    // Mock user activities
    this.mockActivities = [
      {
        id: 'activity-1',
        userId: 'user-1',
        action: 'login',
        resourceType: 'session',
        resourceId: 'session-1',
        description: 'User logged in successfully',
        timestamp: new Date(),
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      {
        id: 'activity-2',
        userId: 'user-1',
        action: 'create',
        resourceType: 'task',
        resourceId: 'task-1',
        description: 'Created task "Design User Interface"',
        timestamp: new Date(Date.now() - 30 * 60 * 1000),
        ipAddress: '192.168.1.100',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      },
      {
        id: 'activity-3',
        userId: 'user-2',
        action: 'update',
        resourceType: 'project',
        resourceId: 'project-1',
        description: 'Updated project "Task Management System"',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        ipAddress: '192.168.1.101',
        userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36'
      },
      {
        id: 'activity-4',
        userId: 'user-4',
        action: 'complete',
        resourceType: 'task',
        resourceId: 'task-2',
        description: 'Completed task "Implement Authentication"',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
        ipAddress: '192.168.1.102',
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15'
      },
      {
        id: 'activity-5',
        userId: 'user-3',
        action: 'logout',
        resourceType: 'session',
        resourceId: 'session-3',
        description: 'User logged out',
        timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        ipAddress: '192.168.1.103',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    ];
  }

  loadUsers(): Observable<User[]> {
    this.loadingSubject.next(true);
    
    return of(this.mockUsers).pipe(
      delay(500),
      tap(users => {
        this.usersSubject.next(users);
        this.loadingSubject.next(false);
      })
    );
  }

  getUserById(id: string): Observable<User | undefined> {
    return of(this.mockUsers.find(user => user.id === id)).pipe(delay(200));
  }

  getUserProfile(userId: string): Observable<UserProfile | undefined> {
    // Mock user profile
    const mockProfile: UserProfile = {
      id: `profile-${userId}`,
      userId: userId,
      bio: 'Passionate developer with 5+ years of experience in web development.',
      phone: '+1 (555) 123-4567',
      department: 'Engineering',
      position: 'Senior Developer',
      skills: ['Angular', 'TypeScript', 'Node.js', 'MongoDB', 'Docker'],
      preferences: {
        theme: 'light',
        notifications: {
          email: true,
          push: true,
          taskReminders: true,
          projectUpdates: true
        },
        language: 'en',
        timezone: 'America/New_York'
      }
    };

    return of(mockProfile).pipe(delay(300));
  }

  updateUser(id: string, updates: Partial<User>): Observable<User> {
    const userIndex = this.mockUsers.findIndex(user => user.id === id);
    
    if (userIndex === -1) {
      throw new Error('User not found');
    }

    const updatedUser = {
      ...this.mockUsers[userIndex],
      ...updates,
      updatedAt: new Date()
    };

    return of(updatedUser).pipe(
      delay(400),
      tap(user => {
        this.mockUsers[userIndex] = user;
        this.usersSubject.next([...this.mockUsers]);
      })
    );
  }

  deactivateUser(id: string): Observable<boolean> {
    return this.updateUser(id, { isActive: false }).pipe(
      map(() => true)
    );
  }

  activateUser(id: string): Observable<boolean> {
    return this.updateUser(id, { isActive: true }).pipe(
      map(() => true)
    );
  }

  getUserActivities(userId?: string): Observable<UserActivity[]> {
    let activities = this.mockActivities;
    
    if (userId) {
      activities = activities.filter(activity => activity.userId === userId);
    }

    return of(activities).pipe(
      delay(300),
      tap(activities => {
        this.activitiesSubject.next(activities);
      })
    );
  }

  getUserStats(): Observable<UserStats> {
    const users = this.mockUsers;
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    
    const activeUsers = users.filter(user => user.isActive).length;
    const newUsersThisMonth = users.filter(user => 
      user.createdAt >= monthStart
    ).length;
    
    const newUsersLastMonth = users.filter(user => 
      user.createdAt >= lastMonth && user.createdAt < monthStart
    ).length;
    
    const growthRate = newUsersLastMonth > 0 
      ? ((newUsersThisMonth - newUsersLastMonth) / newUsersLastMonth) * 100 
      : 0;

    const stats: UserStats = {
      totalUsers: users.length,
      activeUsers: activeUsers,
      inactiveUsers: users.length - activeUsers,
      newUsersThisMonth: newUsersThisMonth,
      userGrowthRate: Math.round(growthRate * 100) / 100
    };

    return of(stats).pipe(delay(200));
  }

  logActivity(action: string, resourceType: string, resourceId: string, description: string): void {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return;

    const activity: UserActivity = {
      id: `activity-${Date.now()}`,
      userId: currentUser.id,
      action,
      resourceType,
      resourceId,
      description,
      timestamp: new Date(),
      ipAddress: '192.168.1.100', // Mock IP
      userAgent: navigator.userAgent
    };

    this.mockActivities.unshift(activity);
    this.activitiesSubject.next([...this.mockActivities]);
  }
}