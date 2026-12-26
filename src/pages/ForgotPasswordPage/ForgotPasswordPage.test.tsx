import { render, screen, fireEvent } from '@testing-library/react';
import App from '../../App';

const goTo = (path: string) => {
  window.history.pushState({}, '', path);
};

describe('ForgotPasswordPage', () => {
  beforeEach(() => {
    localStorage.clear();
    goTo('/forgot-password');
  });

  test('shows the email field', () => {
    render(<App />);

    expect(screen.getByLabelText('Email')).toBeTruthy();
    expect(screen.getByText('Send reset link')).toBeTruthy();
  });

  test('shows an error when the email is empty', () => {
    render(<App />);

    fireEvent.click(screen.getByText('Send reset link'));

    expect(screen.getByText('Please enter a valid email')).toBeTruthy();
  });

  test('shows the confirmation message after sending', () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'test@example.com' } });
    fireEvent.click(screen.getByText('Send reset link'));

    expect(
      screen.getByText('If an account exists for test@example.com, we sent a password reset link.'),
    ).toBeTruthy();
    expect(screen.queryByText('Send reset link')).toBeNull();
  });

  test('Back to sign in link opens the Login page', () => {
    render(<App />);

    fireEvent.click(screen.getByText('Back to sign in'));

    expect(screen.getByText('Sign in to your account')).toBeTruthy();
  });
});
