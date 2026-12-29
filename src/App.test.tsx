import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

const goTo = (path: string) => {
  window.history.pushState({}, '', path);
};

const saveTestUser = () => {
  localStorage.setItem('tf_token', 'fake-token');
  localStorage.setItem(
    'tf_user',
    JSON.stringify({ id: 'seed-001', name: 'Test User', email: 'test@example.com' }),
  );
};

describe('App routes', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('/login shows the Login page', () => {
    goTo('/login');
    render(<App />);

    expect(screen.getByText('Sign in to your account')).toBeTruthy();
  });

  test('/register shows the Register page', () => {
    goTo('/register');
    render(<App />);

    expect(screen.getByText('Create your account')).toBeTruthy();
  });

  test('/forgot-password shows the Forgot Password page', () => {
    goTo('/forgot-password');
    render(<App />);

    expect(screen.getByText('Reset your password')).toBeTruthy();
  });

  test('/dashboard redirects to Login when nobody is logged in', () => {
    goTo('/dashboard');
    render(<App />);

    expect(screen.getByText('Sign in to your account')).toBeTruthy();
    expect(screen.queryByText('Dashboard')).toBeNull();
  });

  test('/dashboard shows the Dashboard when the user is logged in', () => {
    saveTestUser();
    goTo('/dashboard');
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeTruthy();
  });

  test('Logout button on the Dashboard goes back to Login', () => {
    saveTestUser();
    goTo('/dashboard');
    render(<App />);

    fireEvent.click(screen.getByText('Logout'));

    expect(screen.getByText('Sign in to your account')).toBeTruthy();
    expect(localStorage.getItem('tf_token')).toBeNull();
  });

  test('the Dark button in the header switches to the dark theme', () => {
    saveTestUser();
    goTo('/dashboard');
    render(<App />);

    fireEvent.click(screen.getByText('Dark'));

    expect(document.body.classList.contains('dark')).toBe(true);
    expect(screen.getByText('Light')).toBeTruthy();
  });

  test('/project/:id redirects to Login when nobody is logged in', () => {
    goTo('/project/proj-001');
    render(<App />);

    expect(screen.getByText('Sign in to your account')).toBeTruthy();
    expect(screen.queryByText('← Back to dashboard')).toBeNull();
  });

  test('/project/:id shows the Project page', () => {
    saveTestUser();
    goTo('/project/proj-001');
    render(<App />);

    expect(screen.getByText('← Back to dashboard')).toBeTruthy();
  });

  test('an unknown route goes to the Dashboard', () => {
    saveTestUser();
    goTo('/some-page-that-does-not-exist');
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeTruthy();
  });
});
