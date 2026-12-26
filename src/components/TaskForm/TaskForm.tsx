import { useState, SubmitEvent } from 'react';
import { CreateTaskData, Task, TaskPriority, TaskStatus } from '../../api/api';

interface TaskFormProps {
  task?: Task | null;
  onSubmit: (data: CreateTaskData) => Promise<void>;
  onCancel?: () => void;
}

const TaskForm = ({ task, onSubmit, onCancel }: TaskFormProps) => {
  const [title, setTitle] = useState(task ? task.title : '');
  const [description, setDescription] = useState(task ? task.description : '');
  const [dueDate, setDueDate] = useState(task && task.due_date ? task.due_date : '');
  const [priority, setPriority] = useState<TaskPriority>(task ? task.priority : 'medium');
  const [assignee, setAssignee] = useState(task && task.assignee_id ? task.assignee_id : '');
  const [status, setStatus] = useState<TaskStatus>(task ? task.status : 'todo');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();

    if (!title) {
      setError('Task title is required');
      return;
    }

    setError('');
    setSaving(true);

    try {
      await onSubmit({
        title,
        description,
        due_date: dueDate || null,
        priority,
        assignee_id: assignee || null,
        status,
      });

      setTitle('');
      setDescription('');
      setDueDate('');
      setPriority('medium');
      setAssignee('');
      setStatus('todo');
    } catch (err) {
      setError('Could not save the task. Please try again.');
    }

    setSaving(false);
  };

  const submitText = task ? 'Save changes' : 'Add task';

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <h2>{task ? 'Edit task' : 'New task'}</h2>

      <label htmlFor="task-title">Title</label>
      <input
        id="task-title"
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <label htmlFor="task-description">Description</label>
      <textarea
        id="task-description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <label htmlFor="task-due-date">Due date</label>
      <input
        id="task-due-date"
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
      />

      <label htmlFor="task-priority">Priority</label>
      <select
        id="task-priority"
        value={priority}
        onChange={(e) => setPriority(e.target.value as TaskPriority)}
      >
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>

      <label htmlFor="task-assignee">Assignee</label>
      <input
        id="task-assignee"
        type="text"
        value={assignee}
        onChange={(e) => setAssignee(e.target.value)}
      />

      <label htmlFor="task-status">Status</label>
      <select
        id="task-status"
        value={status}
        onChange={(e) => setStatus(e.target.value as TaskStatus)}
      >
        <option value="todo">To Do</option>
        <option value="in_progress">In Progress</option>
        <option value="done">Done</option>
      </select>

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="submit" disabled={saving}>
          {saving ? 'Saving...' : submitText}
        </button>

        {task && (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default TaskForm;
