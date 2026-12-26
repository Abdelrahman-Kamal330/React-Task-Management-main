import { Task, TaskStatus } from '../../api/api';

interface TaskCardProps {
  task: Task;
  highlight?: boolean;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

const TaskCard = ({ task, highlight, onStatusChange, onEdit, onDelete }: TaskCardProps) => {
  const isOverdue =
    task.due_date !== null && new Date(task.due_date) < new Date() && task.status !== 'done';

  let cardClass = 'task-card';
  if (task.status === 'done') {
    cardClass += ' task-done';
  }
  if (highlight) {
    cardClass += ' task-flash';
  }

  return (
    <div className={cardClass}>
      <h3>{task.title}</h3>
      {task.description && <p>{task.description}</p>}

      <div className="task-info">
        <span className={`priority priority-${task.priority}`}>{task.priority}</span>
        <span>{task.assignee_id || 'Unassigned'}</span>
        {task.due_date && (
          <span className={isOverdue ? 'due-date overdue' : 'due-date'}>
            Due date: {task.due_date}
          </span>
        )}
      </div>

      <select
        value={task.status}
        onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
      >
        <option value="todo">To Do</option>
        <option value="in_progress">In Progress</option>
        <option value="done">Done</option>
      </select>

      <div className="task-actions">
        <button className="btn-secondary" onClick={() => onEdit(task)}>
          Edit
        </button>
        <button className="btn-danger" onClick={() => onDelete(task.id)}>
          Delete
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
