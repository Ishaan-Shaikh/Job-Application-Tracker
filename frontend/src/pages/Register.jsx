import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Register() {
  const { user, signUp } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);

    try {
      await signUp(form);
      navigate('/', { replace: true });
    } catch (err) {
      if (err.details?.length) setError(err.details.map(d => d.message).join(', '));
      else setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card auth-card">
      <h1>Create account</h1>
      <div className="subhead">Start tracking your applications</div>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" type="text" autoComplete="name" maxLength={100}
            placeholder="Optional" value={form.name} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required
            placeholder="you@example.com" value={form.email} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password"
            required minLength={8} maxLength={72} placeholder="At least 8 characters"
            value={form.password} onChange={handleChange} />
          <div className="hint">Use at least 8 characters.</div>
        </div>

        <button className="btn" type="submit" disabled={busy}
          style={{ width: '100%', marginTop: '0.5rem' }}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="auth-switch">
        Already registered? <Link to="/login">Log in</Link>
      </p>

      <p className="auth-switch" style={{ marginTop: '0.6rem', fontSize: '0.8rem' }}>
        The first account created becomes the admin.
      </p>
    </div>
  );
}
