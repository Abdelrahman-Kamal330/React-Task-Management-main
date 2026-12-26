import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();

  return (
    <header className="header">
      <Link to="/dashboard" className="header-logo">
        TaskFlow
      </Link>

      <div className="header-user">
        {user && <span>{user.name}</span>}
        <button onClick={logout}>Logout</button>
      </div>
    </header>
  );
};

export default Header;
