import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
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

function Attendance() {
  const [summary, setSummary] = useState(null);
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const fetchData = async () => {
    try {
      const [summaryRes, logsRes] = await Promise.all([
        attendanceAPI.getSummary(),
        attendanceAPI.getLogs({ page, limit: 15 }),
      ]);
      setSummary(summaryRes.data);
      setLogs(logsRes.data.logs);
      setPagination(logsRes.data.pagination);
    } catch (err) {
      console.error('Failed to load attendance data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page]);

  const handleTimeIn = async () => {
    setActionLoading(true);
    setMessage({ text: '', type: '' });
    try {
      const res = await attendanceAPI.timeIn();
      setMessage({ text: res.data.message, type: 'success' });
      await fetchData();
    } catch (err) {
      setMessage({
        text: err.response?.data?.error || 'Failed to time in',
        type: 'error',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleTimeOut = async () => {
    setActionLoading(true);
    setMessage({ text: '', type: '' });
    try {
      const res = await attendanceAPI.timeOut();
      setMessage({ text: res.data.message, type: 'success' });
      await fetchData();
    } catch (err) {
      setMessage({
        text: err.response?.data?.error || 'Failed to time out',
        type: 'error',
      });
    } finally {
      setActionLoading(false);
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
          <div className="dashboard__header">
            <div>
              <h1 className="dashboard__greeting">Attendance Tracker</h1>
              <p className="dashboard__subtitle">
                Record your daily time-in and time-out.
              </p>
            </div>
          </div>

          {/* Clock Action */}
          <div className="clock-section">
            <div className="clock-display">
              <div className="clock-display__time" id="live-clock">
                {new Date().toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </div>
              <div className="clock-display__date">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
            </div>

            <div className="clock-actions">
              {summary?.isClockedIn ? (
                <button
                  className="btn btn--danger btn--lg"
                  onClick={handleTimeOut}
                  disabled={actionLoading}
                >
                  {actionLoading ? (
                    <span className="btn__spinner" />
                  ) : (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="btn__icon">
                        <rect x="6" y="6" width="12" height="12" rx="2" />
                      </svg>
                      Time Out
                    </>
                  )}
                </button>
              ) : (
                <button
                  className="btn btn--success btn--lg"
                  onClick={handleTimeIn}
                  disabled={actionLoading}
                >
                  {actionLoading ? (
                    <span className="btn__spinner" />
                  ) : (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="btn__icon">
                        <polygon points="5 3 19 12 5 21 5 3" />
                      </svg>
                      Time In
                    </>
                  )}
                </button>
              )}
            </div>

            {summary?.isClockedIn && summary?.activeSession && (
              <p className="clock-info">
                Clocked in since{' '}
                {new Date(summary.activeSession.timeIn).toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            )}

            {message.text && (
              <div className={`auth-alert auth-alert--${message.type}`}>
                <span>{message.text}</span>
              </div>
            )}
          </div>

          {/* Attendance History */}
          <div className="recent-logs">
            <div className="recent-logs__header">
              <h3>Attendance History</h3>
              <span className="recent-logs__count">
                {pagination.total || 0} records
              </span>
            </div>

            {logs.length === 0 ? (
              <div className="empty-state">
                <p>No attendance records found.</p>
              </div>
            ) : (
              <>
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

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="pagination">
                    <button
                      className="btn btn--ghost btn--sm"
                      disabled={page <= 1}
                      onClick={() => setPage(page - 1)}
                    >
                      Previous
                    </button>
                    <span className="pagination__info">
                      Page {page} of {pagination.pages}
                    </span>
                    <button
                      className="btn btn--ghost btn--sm"
                      disabled={page >= pagination.pages}
                      onClick={() => setPage(page + 1)}
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default Attendance;
