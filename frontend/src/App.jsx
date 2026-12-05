import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import Footer from './components/Footer.jsx';
import ProtectedRoute from './auth/ProtectedRoute.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Jobs from './pages/Jobs.jsx';
import AddJob from './pages/AddJob.jsx';
import About from './pages/About.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Admin from './pages/Admin.jsx';

// The Navbar and Footer are written once and stay on every page.
// <Routes> swaps the middle part depending on the URL.
// Everything except About/Login/Register needs a logged-in user.
export default function App() {
  return (
    <div className="app-container">
      <Navbar />

      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/about" element={<About />} />

        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/jobs" element={<ProtectedRoute><Jobs /></ProtectedRoute>} />
        <Route path="/add" element={<ProtectedRoute><AddJob key="add" /></ProtectedRoute>} />
        <Route path="/edit/:id" element={<ProtectedRoute><AddJob key="edit" /></ProtectedRoute>} />

        <Route path="/admin" element={<ProtectedRoute adminOnly><Admin /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Footer />
    </div>
  );
}
