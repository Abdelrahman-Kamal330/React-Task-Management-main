import { render, screen, fireEvent } from '@testing-library/react';
import TaskCard from './TaskCard';
import { Task } from '../../api/api';

const task: Task = {
  id: 'task-1',
  project_id: 'proj-1',
  title: 'Test task',
  description: 'Some details',
  status: 'todo',
  priority: 'high',
  assignee_id: 'Ahmed',
  due_date: '2026-01-10',
  created_at: '2026-01-01T10:00:00Z',
  updated_at: '2026-01-01T10:00:00Z',
};

describe('TaskCard', () => {
  test('shows the task details', () => {
    render(<TaskCard task={task} onStatusChange={jest.fn()} onEdit={jest.fn()} onDelete={jest.fn()} />);

    expect(screen.getByText('Test task')).toBeTruthy();
    expect(screen.getByText('Some details')).toBeTruthy();
    expect(screen.getByText('high')).toBeTruthy();
    expect(screen.getByText('Ahmed')).toBeTruthy();
    expect(screen.getByText('Due date: 2026-01-10')).toBeTruthy();
  });

  test('shows Unassigned when the task has no assignee', () => {
    const unassignedTask = { ...task, assignee_id: null };
    render(
      <TaskCard task={unassignedTask} onStatusChange={jest.fn()} onEdit={jest.fn()} onDelete={jest.fn()} />,
    );

    expect(screen.getByText('Unassigned')).toBeTruthy();
  });

  test('adds the flash class when highlight is true', () => {
    render(
      <TaskCard
        task={task}
        highlight={true}
        onStatusChange={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />,
    );

    expect(document.querySelector('.task-flash')).toBeTruthy();
  });

  test('changing the status calls onStatusChange', () => {
    const onStatusChange = jest.fn();
    render(<TaskCard task={task} onStatusChange={onStatusChange} onEdit={jest.fn()} onDelete={jest.fn()} />);

    fireEvent.change(screen.getByDisplayValue('To Do'), { target: { value: 'done' } });

    expect(onStatusChange).toHaveBeenCalledWith('task-1', 'done');
  });

  test('the Edit button calls onEdit with the task', () => {
    const onEdit = jest.fn();
    render(<TaskCard task={task} onStatusChange={jest.fn()} onEdit={onEdit} onDelete={jest.fn()} />);

    fireEvent.click(screen.getByText('Edit'));

    expect(onEdit).toHaveBeenCalledWith(task);
  });

  test('the Delete button calls onDelete with the task id', () => {
    const onDelete = jest.fn();
    render(<TaskCard task={task} onStatusChange={jest.fn()} onEdit={jest.fn()} onDelete={onDelete} />);

    fireEvent.click(screen.getByText('Delete'));

    expect(onDelete).toHaveBeenCalledWith('task-1');
  });
});
