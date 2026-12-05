import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext.jsx';
import { fetchUsers, setUserRole, deleteUser } from '../api.js';

// Admin-only page: list every account, change roles, remove accounts.
export default function Admin() {
  const { user: me } = useAuth();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    fetchUsers()
      .then(setUsers)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleRoleChange(id, role) {
    setBusyId(id);
    setError('');
    try {
      const updated = await setUserRole(id, role);
      setUsers(list => list.map(u => (u.id === updated.id ? updated : u)));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this user and all of their job applications?')) return;

    setBusyId(id);
    setError('');
    try {
      await deleteUser(id);
      setUsers(list => list.filter(u => u.id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="card">
      <h1>Admin</h1>
      <div className="subhead">Manage accounts and roles</div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="empty-message">Loading users…</div>
      ) : (
        <div className="table-wrap">
          <table className="users-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => {
                const isMe = u.id === me.id;
                return (
                  <tr key={u.id}>
                    <td>
                      {u.name || '—'}
                      {isMe && <span className="you-tag">you</span>}
                    </td>
                    <td>{u.email}</td>
                    <td>
                      <select
                        value={u.role}
                        disabled={isMe || busyId === u.id}
                        onChange={e => handleRoleChange(u.id, e.target.value)}
                        aria-label={`Role for ${u.email}`}
                      >
                        <option value="user">user</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td>
                      <button
                        className="delete-btn"
                        disabled={isMe || busyId === u.id}
                        onClick={() => handleDelete(u.id)}
                      >
                        {busyId === u.id ? 'Working…' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="hint" style={{ marginTop: '1rem' }}>
        You cannot change your own role or delete your own account.
      </p>
    </div>
  );
}
