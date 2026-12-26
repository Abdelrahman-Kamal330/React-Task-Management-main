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

describe('Sidebar', () => {
  beforeEach(() => {
    localStorage.clear();
    saveTestUser();
  });

  test('shows the names of the projects', async () => {
    goTo('/dashboard');
    render(<App />);

    await screen.findAllByText('TaskFlow App');
    const sidebar = document.querySelector('.sidebar') as HTMLElement;

    expect(sidebar.textContent).toContain('TaskFlow App');
    expect(sidebar.textContent).toContain('Marketing Site');
  });

  test('+ New project opens the project form on the dashboard', async () => {
    goTo('/dashboard');
    render(<App />);

    await screen.findAllByText('TaskFlow App');
    fireEvent.click(screen.getByText('+ New project'));

    expect(screen.getByText('Add project')).toBeTruthy();
  });

  test('+ New project goes back to the dashboard from a project page', async () => {
    goTo('/project/proj-001');
    render(<App />);

    await screen.findByRole('heading', { name: 'TaskFlow App' });
    fireEvent.click(screen.getByText('+ New project'));

    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeTruthy();
  });

  test('clicking a project in the sidebar opens it', async () => {
    goTo('/dashboard');
    render(<App />);

    await screen.findAllByText('Marketing Site');
    // the sidebar comes first on the page, so its link is the first one
    fireEvent.click(screen.getAllByText('Marketing Site')[0]);

    expect(await screen.findByRole('heading', { name: 'Marketing Site' })).toBeTruthy();
  });
});
