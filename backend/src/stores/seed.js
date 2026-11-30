/* ============================================================
   Sample jobs inserted when the store is empty.
   Shared by both backends (JSON file and Postgres) so they start
   from the same data.
   ============================================================ */

export const SEED_JOBS = [
  { id: '1', title: 'Frontend Developer', company: 'Acme Corp', status: 'applied', location: 'Remote', date: '2025-03-10', notes: 'React required.' },
  { id: '2', title: 'Backend Engineer', company: 'DataFlow', status: 'interview', location: 'Bangalore', date: '2025-03-12', notes: 'Node.js & Postgres.' },
  { id: '3', title: 'UI Designer', company: 'Pixely', status: 'offer', location: 'Remote', date: '2025-03-01', notes: 'Figma portfolio.' },
  { id: '4', title: 'DevOps Intern', company: 'CloudNine', status: 'rejected', location: 'Hybrid', date: '2025-02-20', notes: 'No visa.' },
];
