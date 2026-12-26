import { render, screen, fireEvent } from '@testing-library/react';
import App from '../../App';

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

describe('LoginPage', () => {
  beforeEach(() => {
    localStorage.clear();
    goTo('/login');
  });

  test('shows the email and password fields', () => {
    render(<App />);

    expect(screen.getByLabelText('Email')).toBeTruthy();
    expect(screen.getByLabelText('Password')).toBeTruthy();
    expect(screen.getByText('Sign in')).toBeTruthy();
  });

  test('shows an error when the email is empty', () => {
    render(<App />);

    fireEvent.click(screen.getByText('Sign in'));

    expect(screen.getByText('Please enter a valid email')).toBeTruthy();
  });

  test('shows an error when the password is empty', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'test@example.com' } });
    fireEvent.click(screen.getByText('Sign in'));

    expect(screen.getByText('Please enter your password')).toBeTruthy();
  });

  test('Use test credentials fills the email and password', () => {
    render(<App />);

    fireEvent.click(screen.getByText('Use test credentials'));

    const emailInput = screen.getByLabelText('Email') as HTMLInputElement;
    const passwordInput = screen.getByLabelText('Password') as HTMLInputElement;
    expect(emailInput.value).toBe('test@example.com');
    expect(passwordInput.value).toBe('password123');
  });

  test('Sign up link opens the Register page', () => {
    render(<App />);

    fireEvent.click(screen.getByText('Sign up'));

    expect(screen.getByText('Create your account')).toBeTruthy();
  });

  test('Forgot password link opens the Forgot Password page', () => {
    render(<App />);

    fireEvent.click(screen.getByText('Forgot password?'));

    expect(screen.getByText('Reset your password')).toBeTruthy();
  });

  test('a logged in user goes to the Dashboard', () => {
    saveTestUser();
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeTruthy();
  });
});
