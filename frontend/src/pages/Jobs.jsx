import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import JobCard from '../components/JobCard.jsx';
import { loadJobs, removeJob } from '../storage.js';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    loadJobs()
      .then(setJobs)
      .catch(err => alert(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id) {
    if (!confirm('Delete this job application?')) return;
    try {
      await removeJob(id);
      const updated = jobs.filter(j => j.id !== id);
      setJobs(updated);   // update the screen
    } catch (err) {
      alert(err.message);
    }
  }

  function handleEdit(id) {
    navigate('/edit/' + id);
  }

  return (
    <div className="card">
      <h1>All Jobs</h1>
      <div className="subhead">
        {jobs.length} application{jobs.length !== 1 ? 's' : ''} tracked
      </div>

      {loading ? (
        <div className="empty-message">Loading jobs…</div>
      ) : jobs.length === 0 ? (
        <div className="empty-message">
          No jobs found. <Link to="/add">Add your first job</Link>
        </div>
      ) : (
        <div className="jobs-grid">
          {jobs.map(job => (
            <JobCard key={job.id} job={job} onEdit={handleEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
