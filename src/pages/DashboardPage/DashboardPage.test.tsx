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
// so the tests that add, edit and delete projects come last.
describe('DashboardPage', () => {
  beforeEach(() => {
    localStorage.clear();
    saveTestUser();
    goTo('/dashboard');
  });

  test('shows the projects from the API', async () => {
    render(<App />);

    expect(await screen.findAllByText('TaskFlow App')).toBeTruthy();
    expect(screen.getAllByText('Marketing Site')).toBeTruthy();
  });

  test('shows the stats cards', async () => {
    render(<App />);

    await screen.findAllByText('TaskFlow App');

    expect(screen.getByText('6')).toBeTruthy();
    expect(screen.getByText('33%')).toBeTruthy();
  });

  test('shows the progress of each project', async () => {
    render(<App />);

    expect(await screen.findByText('40% completed · 5 tasks')).toBeTruthy();
    expect(screen.getByText('0% completed · 1 task')).toBeTruthy();
  });

  test('the project form is hidden until + New Project is clicked', async () => {
    render(<App />);

    await screen.findAllByText('TaskFlow App');
    expect(screen.queryByText('Add project')).toBeNull();

    fireEvent.click(screen.getByText('+ New Project'));

    expect(screen.getByText('Add project')).toBeTruthy();
  });

  test('shows an error when the project name is empty', async () => {
    render(<App />);

    await screen.findAllByText('TaskFlow App');
    fireEvent.click(screen.getByText('+ New Project'));
    fireEvent.click(screen.getByText('Add project'));

    expect(screen.getByText('Project name is required')).toBeTruthy();
  });

  test('adds a new project', async () => {
    render(<App />);

    await screen.findAllByText('TaskFlow App');
    fireEvent.click(screen.getByText('+ New Project'));
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Mobile App' } });
    fireEvent.click(screen.getByText('Add project'));

    expect(await screen.findAllByText('Mobile App')).toBeTruthy();
  });

  test('edits a project', async () => {
    render(<App />);

    await screen.findAllByText('TaskFlow App');
    fireEvent.click(screen.getAllByText('Edit')[0]);

    const nameInput = screen.getByLabelText('Name') as HTMLInputElement;
    expect(nameInput.value).toBe('TaskFlow App');

    fireEvent.change(nameInput, { target: { value: 'TaskFlow App v2' } });
    fireEvent.click(screen.getByText('Save changes'));

    expect(await screen.findAllByText('TaskFlow App v2')).toBeTruthy();
  });

  test('deletes a project', async () => {
    window.confirm = () => true;
    render(<App />);

    await screen.findAllByText('Marketing Site');
    fireEvent.click(screen.getAllByText('Delete')[1]);

    expect(screen.queryByText('Marketing Site')).toBeNull();
  });
});
