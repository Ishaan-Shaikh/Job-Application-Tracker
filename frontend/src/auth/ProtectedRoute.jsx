import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';

/**
 * Wraps a page that requires a login.
 *   <ProtectedRoute>...</ProtectedRoute>            any logged-in user
 *   <ProtectedRoute adminOnly>...</ProtectedRoute>  admins only
 *
 * Remembers where you were going, so login can send you back there.
 */
export default function ProtectedRoute({ adminOnly = false, children }) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) {
    return (
      <div className="card">
        <div className="empty-message">Checking your session…</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}
