import { useAuth } from '../../context/AuthContext';

interface HeaderProps {
  title: string;
}

const Header = ({ title }: HeaderProps) => {
  const { user, logout } = useAuth();

  return (
    <header className="header">
      <h1 className="header-title">{title}</h1>

      <div className="header-user">
        {user && <span>{user.name}</span>}
        <button onClick={logout}>Logout</button>
      </div>
    </header>
  );
};

export default Header;
