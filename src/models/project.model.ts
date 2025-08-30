import { User } from './user.model';
import { Task } from './task.model';

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  ownerId: string;
  teamMembers: ProjectMember[];
  startDate: Date;
  endDate?: Date;
  budget?: number;
  spentBudget?: number;
  progress: number;
  tags: string[];
  color: string;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
  tasks?: Task[];
  owner?: User;
}

export interface ProjectMember {
  id: string;
  projectId: string;
  userId: string;
  role: ProjectRole;
  permissions: ProjectPermission[];
  joinedAt: Date;
  user?: User;
}

export interface CreateProjectRequest {
  name: string;
  description: string;
  priority: ProjectPriority;
  startDate: Date;
  endDate?: Date;
  budget?: number;
  tags: string[];
  color: string;
  teamMembers: {
    userId: string;
    role: ProjectRole;
    permissions: ProjectPermission[];
  }[];
}

export interface UpdateProjectRequest {
  name?: string;
  description?: string;
  status?: ProjectStatus;
  priority?: ProjectPriority;
  startDate?: Date;
  endDate?: Date;
  budget?: number;
  tags?: string[];
  color?: string;
  isArchived?: boolean;
}

export enum ProjectStatus {
  PLANNING = 'planning',
  ACTIVE = 'active',
  ON_HOLD = 'on_hold',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum ProjectPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum ProjectRole {
  OWNER = 'owner',
  MANAGER = 'manager',
  MEMBER = 'member',
  VIEWER = 'viewer'
}

export enum ProjectPermission {
  VIEW_TASKS = 'view_tasks',
  CREATE_TASKS = 'create_tasks',
  EDIT_TASKS = 'edit_tasks',
  DELETE_TASKS = 'delete_tasks',
  MANAGE_MEMBERS = 'manage_members',
  EDIT_PROJECT = 'edit_project',
  DELETE_PROJECT = 'delete_project'
}

export interface ProjectFilters {
  status?: ProjectStatus[];
  priority?: ProjectPriority[];
  ownerId?: string[];
  tags?: string[];
  startDateFrom?: Date;
  startDateTo?: Date;
  endDateFrom?: Date;
  endDateTo?: Date;
}

export interface ProjectStats {
  total: number;
  active: number;
  completed: number;
  onHold: number;
  cancelled: number;
  overdue: number;
  totalBudget: number;
  spentBudget: number;
  averageProgress: number;
}