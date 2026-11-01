import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { loadJobs, saveJobs } from '../storage.js';

const emptyForm = { title: '', company: '', status: 'applied', location: '', date: '', notes: '' };

// This one page is used for both "Add" (/add) and "Edit" (/edit/:id)
export default function AddJob() {
  const { id } = useParams();                 // only exists on /edit/:id
  const navigate = useNavigate();

  const [editingJob, setEditingJob] = useState(null);
  const [form, setForm] = useState(emptyForm);

  // Load the job being edited from the backend (GET /api/jobs)
  useEffect(() => {
    if (!id) return;
    loadJobs()
      .then(jobs => {
        const job = jobs.find(j => j.id === id) || null;
        setEditingJob(job);
        if (job) {
          setForm({
            title: job.title,
            company: job.company,
            status: job.status,
            location: job.location || '',
            date: job.date || '',
            notes: job.notes || '',
          });
        }
      })
      .catch(err => alert(err.message));
  }, [id]);

  // "form" holds what is typed in the inputs
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const title = form.title.trim();
    const company = form.company.trim();
    if (!title || !company) {
      alert('Title and Company are required.');
      return;
    }

    const cleaned = { ...form, title, company, location: form.location.trim(), notes: form.notes.trim() };

    try {
      if (editingJob) {
        // Update goes to PUT /api/jobs/:id
        await saveJobs({ ...cleaned, id: editingJob.id, date: form.date || editingJob.date });
      } else {
        // Create goes to POST /api/jobs
        await saveJobs({ ...cleaned, date: form.date || new Date().toISOString().split('T')[0] });
      }
    } catch (err) {
      alert(err.message);
      return;
    }

    navigate('/jobs');
  }

  return (
    <div className="card">
      <h1>{editingJob ? 'Edit Job' : 'Add Job'}</h1>
      <div className="subhead">
        {editingJob ? 'Update application details' : 'Track a new application'}
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="title">Job Title *</label>
            <input id="title" name="title" type="text" required placeholder="e.g. Frontend Developer"
              value={form.title} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label htmlFor="company">Company *</label>
            <input id="company" name="company" type="text" required placeholder="e.g. Acme Corp"
              value={form.company} onChange={handleChange} />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select id="status" name="status" value={form.status} onChange={handleChange}>
              <option value="applied">Applied</option>
              <option value="interview">Interview</option>
              <option value="offer">Offer</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="location">Location</label>
            <input id="location" name="location" type="text" placeholder="Remote, Hybrid..."
              value={form.location} onChange={handleChange} />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="date">Date Applied</label>
          <input id="date" name="date" type="date" value={form.date} onChange={handleChange} />
        </div>

        <div className="form-group">
          <label htmlFor="notes">Notes</label>
          <textarea id="notes" name="notes" placeholder="Any extra details..."
            value={form.notes} onChange={handleChange} />
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1.8rem' }}>
          <button type="submit" className="btn" style={{ flex: 1 }}>
            {editingJob ? 'Update Job' : 'Save Job'}
          </button>
          <Link to="/jobs" className="btn btn-outline" style={{ flex: 1 }}>Cancel</Link>
        </div>
      </form>
    </div>
  );
}
