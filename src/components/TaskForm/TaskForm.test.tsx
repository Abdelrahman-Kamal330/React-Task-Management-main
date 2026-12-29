import { render, screen, fireEvent } from '@testing-library/react';
import TaskForm from './TaskForm';
import { Task } from '../../api/api';

const task: Task = {
  id: 'task-1',
  project_id: 'proj-1',
  title: 'Test task',
  description: 'Some details',
  status: 'in_progress',
  priority: 'high',
  assignee_id: 'Ahmed',
  due_date: '2026-01-10',
  created_at: '2026-01-01T10:00:00Z',
  updated_at: '2026-01-01T10:00:00Z',
};

describe('TaskForm', () => {
  test('shows an error when the title is empty', () => {
    const onSubmit = jest.fn();
    render(<TaskForm onSubmit={onSubmit} />);

    fireEvent.click(screen.getByText('Add task'));

    expect(screen.getByText('Task title is required')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('sends the form data when it is submitted', async () => {
    const onSubmit = jest.fn(() => Promise.resolve());
    render(<TaskForm onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'My task' } });
    fireEvent.change(screen.getByLabelText('Priority'), { target: { value: 'high' } });
    fireEvent.change(screen.getByLabelText('Assignee'), { target: { value: 'Sara' } });
    fireEvent.click(screen.getByText('Add task'));

    // wait until the form finished saving
    await screen.findByText('Add task');

    expect(onSubmit).toHaveBeenCalledWith({
      title: 'My task',
      description: '',
      due_date: null,
      priority: 'high',
      assignee_id: 'Sara',
      status: 'todo',
    });
  });

  test('fills the fields when editing a task', () => {
    render(<TaskForm task={task} onSubmit={jest.fn()} onCancel={jest.fn()} />);

    const titleInput = screen.getByLabelText('Title') as HTMLInputElement;
    const assigneeInput = screen.getByLabelText('Assignee') as HTMLInputElement;

    expect(screen.getByText('Edit task')).toBeTruthy();
    expect(titleInput.value).toBe('Test task');
    expect(assigneeInput.value).toBe('Ahmed');
    expect(screen.getByText('Save changes')).toBeTruthy();
  });

  test('the Cancel button calls onCancel', () => {
    const onCancel = jest.fn();
    render(<TaskForm task={task} onSubmit={jest.fn()} onCancel={onCancel} />);

    fireEvent.click(screen.getByText('Cancel'));

    expect(onCancel).toHaveBeenCalled();
  });
});
