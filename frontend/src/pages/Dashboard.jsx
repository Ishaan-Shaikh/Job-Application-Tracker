import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard.jsx';
import JobCard from '../components/JobCard.jsx';
import { loadJobs } from '../storage.js';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Dashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadJobs()
      .then(setJobs)
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const countByStatus = status => jobs.filter(j => j.status === status).length;
  const recentJobs = [...jobs]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 3);

  return (
    <div className="card">
      <h1>Dashboard</h1>
      <div className="subhead">
        {user?.name ? `Welcome back, ${user.name}` : 'Overview of your job applications'}
      </div>

      {user?.role === 'admin' && (
        <div className="alert alert-info">
          Admin view — showing applications from every user.
        </div>
      )}

      {loading ? (
        <div className="empty-message">Loading jobs…</div>
      ) : (
        <>
          <div className="stats-row">
            <StatCard number={jobs.length} label="Total" />
            <StatCard number={countByStatus('applied')} label="Applied" />
            <StatCard number={countByStatus('interview')} label="Interview" />
            <StatCard number={countByStatus('offer')} label="Offer" />
            <StatCard number={countByStatus('rejected')} label="Rejected" />
          </div>

          <h2 style={{ marginTop: '2rem' }}>Recent applications</h2>
          <div className="jobs-grid">
            {recentJobs.length === 0 ? (
              <div className="empty-message">
                No applications yet. <Link to="/add">Add your first job!</Link>
              </div>
            ) : (
              recentJobs.map(job => <JobCard key={job.id} job={job} />)
            )}
          </div>
        </>
      )}
    </div>
  );
}
