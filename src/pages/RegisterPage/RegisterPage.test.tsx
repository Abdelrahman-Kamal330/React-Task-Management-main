import { render, screen, fireEvent } from '@testing-library/react';
import App from '../../App';

const goTo = (path: string) => {
  window.history.pushState({}, '', path);
};

describe('RegisterPage', () => {
  beforeEach(() => {
    localStorage.clear();
    goTo('/register');
  });

  test('shows the name, email and password fields', () => {
    render(<App />);

    expect(screen.getByLabelText('Name')).toBeTruthy();
    expect(screen.getByLabelText('Email')).toBeTruthy();
    expect(screen.getByLabelText('Password')).toBeTruthy();
    expect(screen.getByText('Sign up')).toBeTruthy();
  });

  test('shows an error when the fields are empty', () => {
    render(<App />);

    fireEvent.click(screen.getByText('Sign up'));

    expect(screen.getByText('Please fill in all fields')).toBeTruthy();
  });

  test('Sign in link opens the Login page', () => {
    render(<App />);

    fireEvent.click(screen.getByText('Sign in'));

    expect(screen.getByText('Sign in to your account')).toBeTruthy();
  });
});
