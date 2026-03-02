import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { attendanceAPI } from '../services/api';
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

function StudentDashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [recentLogs, setRecentLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryRes, logsRes] = await Promise.all([
          attendanceAPI.getSummary(),
          attendanceAPI.getLogs({ limit: 5 }),
        ]);
        setSummary(summaryRes.data);
        setRecentLogs(logsRes.data.logs);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDownloadReport = async () => {
    try {
      const res = await attendanceAPI.downloadReport();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `internova-report.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download report:', err);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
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
          {/* Welcome Section */}
          <motion.div className="dashboard__header" variants={fadeUp} custom={0}>
            <div>
              <h1 className="dashboard__greeting">
                {getGreeting()}, {user?.fullName?.split(' ')[0]}
              </h1>
              <p className="dashboard__subtitle">
                Here&apos;s an overview of your internship progress.
              </p>
            </div>
            <button className="btn btn--primary" onClick={handleDownloadReport}>
              <svg viewBox="0 0 20 20" fill="currentColor" className="btn__icon">
                <path
                  fillRule="evenodd"
                  d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
              Download Report
            </button>
          </motion.div>

          {/* Stats Cards */}
          <motion.div className="stats-grid" variants={stagger}>
            <div className="stat-card">
              <div className="stat-card__icon stat-card__icon--primary">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <div className="stat-card__content">
                <span className="stat-card__label">Rendered Hours</span>
                <span className="stat-card__value">
                  {summary?.totalRenderedHours || 0}
                </span>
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
                <span className="stat-card__label">Required Hours</span>
                <span className="stat-card__value">
                  {summary?.requiredHours || 0}
                </span>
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
                <span className="stat-card__value">
                  {summary?.remainingHours || 0}
                </span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card__icon stat-card__icon--info">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <div className="stat-card__content">
                <span className="stat-card__label">Days Attended</span>
                <span className="stat-card__value">
                  {summary?.completedDays || 0}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Progress Bar */}
          <motion.div className="progress-section" variants={fadeUp} custom={2}>
            <div className="progress-section__header">
              <h3>Overall Progress</h3>
              <span className="progress-section__pct">
                {summary?.progressPercent || 0}%
              </span>
            </div>
            <div className="progress-bar">
              <div
                className="progress-bar__fill"
                style={{ width: `${Math.min(summary?.progressPercent || 0, 100)}%` }}
              />
            </div>
            <p className="progress-section__note">
              {summary?.isClockedIn
                ? 'You are currently clocked in.'
                : 'You are not clocked in right now.'}
            </p>
          </motion.div>

          {/* Recent Logs */}
          <motion.div className="recent-logs" variants={fadeUp} custom={3}>
            <div className="recent-logs__header">
              <h3>Recent Attendance</h3>
            </div>
            {recentLogs.length === 0 ? (
              <div className="empty-state">
                <p>No attendance records yet. Start by clocking in!</p>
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
                    {recentLogs.map((log) => (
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

export default StudentDashboard;
