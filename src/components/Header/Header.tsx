import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

interface HeaderProps {
  title: string;
}

const Header = ({ title }: HeaderProps) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="header">
      <h1 className="header-title">{title}</h1>

      <div className="header-user">
        <button onClick={toggleTheme}>{theme === 'light' ? 'Dark' : 'Light'}</button>
        {user && <span>{user.name}</span>}
        <button onClick={logout}>Logout</button>
      </div>
    </header>
  );
};

export default Header;
