import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { adminAPI } from '../services/api';
import Navbar from '../components/Navbar';
import '../styles/dashboard.css';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.1, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

const stagger = {
  visible: { transition: { staggerChildren: 0.08 } },
};

function StudentLogs() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [student, setStudent] = useState(null);
  const [logs, setLogs] = useState([]);
  const [totalRenderedHours, setTotalRenderedHours] = useState(0);
  const [remainingHours, setRemainingHours] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await adminAPI.getStudentLogs(id);
        setStudent(res.data.student);
        setLogs(res.data.logs);
        setTotalRenderedHours(res.data.totalRenderedHours);
        setRemainingHours(res.data.remainingHours);
      } catch (err) {
        console.error('Failed to load student logs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleDownloadReport = async () => {
    try {
      const res = await adminAPI.downloadStudentReport(id);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `report-${student?.fullName || id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download report:', err);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="page-container">
          <div className="loading-screen">
            <div className="loading-spinner" />
          </div>
        </div>
      </>
    );
  }

  if (!student) {
    return (
      <>
        <Navbar />
        <div className="page-container">
          <div className="empty-state">
            <p>Student not found.</p>
            <button className="btn btn--primary" onClick={() => navigate('/dashboard')}>
              Back to Dashboard
            </button>
          </div>
        </div>
      </>
    );
  }

  const progress = Math.min(
    100,
    Math.round((totalRenderedHours / student.requiredHours) * 10000) / 100
  );

  return (
    <div className="app-layout">
      <Navbar />
      <motion.div
        className="page-container"
        initial="hidden"
        animate="visible"
        variants={stagger}
      >
        <div className="dashboard">
          <motion.div className="dashboard__header" variants={fadeUp} custom={0}>
            <div>
              <button
                className="btn btn--ghost btn--sm"
                onClick={() => navigate('/dashboard')}
                style={{ marginBottom: '0.5rem' }}
              >
                &larr; Back to Dashboard
              </button>
              <h1 className="dashboard__greeting">{student.fullName}</h1>
              <p className="dashboard__subtitle">
                {student.email} &middot; {student.school} &middot;{' '}
                {student.course}
              </p>
            </div>
            <button className="btn btn--primary" onClick={handleDownloadReport}>
              Download PDF
            </button>
          </motion.div>

          {/* Student Stats */}
          <motion.div className="stats-grid stats-grid--3" variants={stagger}>
            <div className="stat-card">
              <div className="stat-card__icon stat-card__icon--primary">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <div className="stat-card__content">
                <span className="stat-card__label">Rendered</span>
                <span className="stat-card__value">{totalRenderedHours} hrs</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-card__icon stat-card__icon--secondary">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <div className="stat-card__content">
                <span className="stat-card__label">Required</span>
                <span className="stat-card__value">{student.requiredHours} hrs</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-card__icon stat-card__icon--accent">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 20V10" />
                  <path d="M12 20V4" />
                  <path d="M6 20v-6" />
                </svg>
              </div>
              <div className="stat-card__content">
                <span className="stat-card__label">Remaining</span>
                <span className="stat-card__value">{remainingHours} hrs</span>
              </div>
            </div>
          </motion.div>

          {/* Progress */}
          <motion.div className="progress-section" variants={fadeUp} custom={1}>
            <div className="progress-section__header">
              <h3>Completion Progress</h3>
              <span className="progress-section__pct">{progress}%</span>
            </div>
            <div className="progress-bar">
              <div
                className="progress-bar__fill"
                style={{ width: `${progress}%` }}
              />
            </div>
          </motion.div>

          {/* Logs Table */}
          <motion.div className="recent-logs" variants={fadeUp} custom={2}>
            <div className="recent-logs__header">
              <h3>Full Attendance Log</h3>
              <span className="recent-logs__count">{logs.length} records</span>
            </div>

            {logs.length === 0 ? (
              <div className="empty-state">
                <p>No attendance records for this student.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Time In</th>
                      <th>Time Out</th>
                      <th>Hours</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log._id}>
                        <td>{log.date}</td>
                        <td>
                          {new Date(log.timeIn).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td>
                          {log.timeOut
                            ? new Date(log.timeOut).toLocaleTimeString('en-US', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : '—'}
                        </td>
                        <td>{log.totalHours.toFixed(2)}</td>
                        <td>
                          <span
                            className={`status-badge status-badge--${log.status}`}
                          >
                            {log.status === 'clocked-in' ? 'Active' : 'Completed'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

export default StudentLogs;
