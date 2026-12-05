import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

// Links only make sense once you are logged in - the pages behind them
// are protected, so showing them to a guest would only cause redirects.
const links = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/jobs', label: 'All Jobs' },
  { to: '/add', label: 'Add Job' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    signOut();
    navigate('/login', { replace: true });
  }

  return (
    <nav>
      <div className="logo"><span>📋</span> JobTrack</div>

      <div className="nav-links">
        {user && links.map(link => (
          <NavLink key={link.to} to={link.to} end={link.end}>
            {link.label}
          </NavLink>
        ))}

        {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}

        {user ? (
          <div className="nav-user">
            <span className={`role-badge ${user.role}`}>{user.role}</span>
            <span className="nav-email" title={user.email}>{user.name || user.email}</span>
            <button className="link-btn" onClick={handleLogout}>Log out</button>
          </div>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register">Register</NavLink>
          </>
        )}
      </div>
    </nav>
  );
}
