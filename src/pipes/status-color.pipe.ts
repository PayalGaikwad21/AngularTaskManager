import { Pipe, PipeTransform } from '@angular/core';
import { TaskStatus, TaskPriority } from '../models/task.model';
import { ProjectStatus, ProjectPriority } from '../models/project.model';

@Pipe({
  name: 'statusColor',
  standalone: true
})
export class StatusColorPipe implements PipeTransform {
  transform(status: TaskStatus | ProjectStatus | TaskPriority | ProjectPriority, type: 'task' | 'project' | 'priority' = 'task'): string {
    if (type === 'priority') {
      return this.getPriorityColor(status as TaskPriority | ProjectPriority);
    } else if (type === 'project') {
      return this.getProjectStatusColor(status as ProjectStatus);
    } else {
      return this.getTaskStatusColor(status as TaskStatus);
    }
  }

  private getTaskStatusColor(status: TaskStatus): string {
    switch (status) {
      case TaskStatus.TODO:
        return 'var(--gray-500)';
      case TaskStatus.IN_PROGRESS:
        return 'var(--primary)';
      case TaskStatus.IN_REVIEW:
        return 'var(--warning)';
      case TaskStatus.COMPLETED:
        return 'var(--success)';
      case TaskStatus.CANCELLED:
        return 'var(--error)';
      default:
        return 'var(--gray-500)';
    }
  }

  private getProjectStatusColor(status: ProjectStatus): string {
    switch (status) {
      case ProjectStatus.PLANNING:
        return 'var(--gray-500)';
      case ProjectStatus.ACTIVE:
        return 'var(--primary)';
      case ProjectStatus.ON_HOLD:
        return 'var(--warning)';
      case ProjectStatus.COMPLETED:
        return 'var(--success)';
      case ProjectStatus.CANCELLED:
        return 'var(--error)';
      default:
        return 'var(--gray-500)';
    }
  }

  private getPriorityColor(priority: TaskPriority | ProjectPriority): string {
    switch (priority) {
      case 'low':
        return 'var(--success)';
      case 'medium':
        return 'var(--warning)';
      case 'high':
        return 'var(--accent)';
      case 'urgent':
      case 'critical':
        return 'var(--error)';
      default:
        return 'var(--gray-500)';
    }
  }
}