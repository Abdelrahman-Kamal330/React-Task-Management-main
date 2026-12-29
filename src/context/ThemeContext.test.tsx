import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider, useTheme } from './ThemeContext';

const TestComponent = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <div>
      <p>{theme}</p>
      <button onClick={toggleTheme}>Toggle</button>
    </div>
  );
};

describe('ThemeContext', () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.classList.remove('dark');
  });

  test('uses the light theme when nothing is saved', () => {
    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>,
    );

    expect(screen.getByText('light')).toBeTruthy();
    expect(document.body.classList.contains('dark')).toBe(false);
  });

  test('uses the dark theme when it is saved in localStorage', () => {
    localStorage.setItem('tf_theme', 'dark');

    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>,
    );

    expect(screen.getByText('dark')).toBeTruthy();
    expect(document.body.classList.contains('dark')).toBe(true);
  });

  test('toggleTheme switches between light and dark and saves it', () => {
    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByText('Toggle'));

    expect(screen.getByText('dark')).toBeTruthy();
    expect(document.body.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('tf_theme')).toBe('dark');

    fireEvent.click(screen.getByText('Toggle'));

    expect(screen.getByText('light')).toBeTruthy();
    expect(document.body.classList.contains('dark')).toBe(false);
  });
});
