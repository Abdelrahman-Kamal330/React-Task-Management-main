import { render, screen, fireEvent } from '@testing-library/react';
import { setupServer } from 'msw/node';
import { handlers } from '../../mocks/handlers';
import App from '../../App';

const server = setupServer(...handlers);

beforeAll(() => server.listen());
afterAll(() => server.close());

const goTo = (path: string) => {
  window.history.pushState({}, '', path);
};

const saveTestUser = () => {
  const token = btoa(JSON.stringify({ userId: 'seed-001', exp: Date.now() + 1000 * 60 * 60 }));
  localStorage.setItem('tf_token', token);
  localStorage.setItem(
    'tf_user',
    JSON.stringify({ id: 'seed-001', name: 'Test User', email: 'test@example.com' }),
  );
};

// The mock database keeps its changes between tests,
// so the tests that add, edit and delete tasks come last.
describe('ProjectPage', () => {
  beforeEach(() => {
    localStorage.clear();
    saveTestUser();
    goTo('/project/proj-001');
  });

  test('shows the project and its tasks in the right columns', async () => {
    render(<App />);

    expect(await screen.findByRole('heading', { name: 'TaskFlow App' })).toBeTruthy();
    expect(screen.getByText('To Do (1)')).toBeTruthy();
    expect(screen.getByText('In Progress (2)')).toBeTruthy();
    expect(screen.getByText('Done (2)')).toBeTruthy();
    expect(screen.getByText('Write unit tests')).toBeTruthy();
  });

  test('searches tasks by title', async () => {
    render(<App />);

    await screen.findByRole('heading', { name: 'TaskFlow App' });
    fireEvent.change(screen.getByPlaceholderText('Search tasks...'), {
      target: { value: 'unit' },
    });

    expect(screen.getByText('Write unit tests')).toBeTruthy();
    expect(screen.queryByText('Build dashboard UI')).toBeNull();
  });

  test('searches tasks by description and assignee', async () => {
    render(<App />);

    await screen.findByRole('heading', { name: 'TaskFlow App' });
    const searchInput = screen.getByPlaceholderText('Search tasks...');

    fireEvent.change(searchInput, { target: { value: 'msw' } });
    expect(screen.getByText('Connect mock API')).toBeTruthy();
    expect(screen.queryByText('Write unit tests')).toBeNull();

    fireEvent.change(searchInput, { target: { value: 'test user' } });
    expect(screen.getByText('Build dashboard UI')).toBeTruthy();
    expect(screen.queryByText('Connect mock API')).toBeNull();
  });

  test('filters tasks by priority', async () => {
    render(<App />);

    await screen.findByRole('heading', { name: 'TaskFlow App' });
    fireEvent.change(screen.getByDisplayValue('All priorities'), { target: { value: 'high' } });

    expect(screen.getByText('To Do (0)')).toBeTruthy();
    expect(screen.getByText('In Progress (0)')).toBeTruthy();
    expect(screen.getByText('Done (2)')).toBeTruthy();
  });

  test('filters tasks by assignee', async () => {
    render(<App />);

    await screen.findByRole('heading', { name: 'TaskFlow App' });
    fireEvent.change(screen.getByDisplayValue('All assignees'), {
      target: { value: 'Test User' },
    });

    expect(screen.getByText('To Do (0)')).toBeTruthy();
    expect(screen.getByText('In Progress (1)')).toBeTruthy();
    expect(screen.getByText('Done (2)')).toBeTruthy();
  });

  test('Clear filters shows all the tasks again', async () => {
    render(<App />);

    await screen.findByRole('heading', { name: 'TaskFlow App' });
    fireEvent.change(screen.getByDisplayValue('All priorities'), { target: { value: 'high' } });
    fireEvent.click(screen.getByText('Clear filters'));

    expect(screen.getByText('To Do (1)')).toBeTruthy();
    expect(screen.getByText('In Progress (2)')).toBeTruthy();
  });

  test('shows an error when the task title is empty', async () => {
    render(<App />);

    await screen.findByRole('heading', { name: 'TaskFlow App' });
    fireEvent.click(screen.getByText('Add task'));

    expect(screen.getByText('Task title is required')).toBeTruthy();
  });

  test('adds a new task', async () => {
    render(<App />);

    await screen.findByRole('heading', { name: 'TaskFlow App' });
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'New test task' } });
    fireEvent.click(screen.getByText('Add task'));

    expect(await screen.findByText('New test task')).toBeTruthy();
    expect(screen.getByText('To Do (2)')).toBeTruthy();
  });

  test('changes the status of a task', async () => {
    render(<App />);

    await screen.findByRole('heading', { name: 'TaskFlow App' });
    fireEvent.change(screen.getAllByDisplayValue('In Progress')[0], {
      target: { value: 'done' },
    });

    expect(screen.getByText('In Progress (1)')).toBeTruthy();
    expect(screen.getByText('Done (3)')).toBeTruthy();
  });

  test('edits a task', async () => {
    render(<App />);

    await screen.findByRole('heading', { name: 'TaskFlow App' });
    fireEvent.click(screen.getAllByText('Edit')[0]);

    const titleInput = screen.getByLabelText('Title') as HTMLInputElement;
    expect(titleInput.value).toBe('Write unit tests');

    fireEvent.change(titleInput, { target: { value: 'Write more tests' } });
    fireEvent.click(screen.getByText('Save changes'));

    expect(await screen.findByText('Write more tests')).toBeTruthy();
  });

  test('deletes a task', async () => {
    window.confirm = () => true;
    render(<App />);

    await screen.findByText('Write more tests');
    fireEvent.click(screen.getAllByText('Delete')[0]);

    expect(screen.queryByText('Write more tests')).toBeNull();
  });
});
