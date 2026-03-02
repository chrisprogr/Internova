import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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

function AdminDashboard() {
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [overviewRes, studentsRes] = await Promise.all([
        adminAPI.getOverview(),
        adminAPI.getStudents({ page, limit: 15, search }),
      ]);
      setOverview(overviewRes.data);
      setStudents(studentsRes.data.students);
      setPagination(studentsRes.data.pagination);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page, search]);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleDownloadReport = async (studentId) => {
    try {
      const res = await adminAPI.downloadStudentReport(studentId);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `student-report-${studentId}.pdf`);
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
              <h1 className="dashboard__greeting">Admin Dashboard</h1>
              <p className="dashboard__subtitle">
                Manage and monitor intern attendance across the system.
              </p>
            </div>
          </motion.div>

          {/* Overview Stats */}
          <motion.div className="stats-grid" variants={stagger}>
            <div className="stat-card">
              <div className="stat-card__icon stat-card__icon--primary">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 00-3-3.87" />
                  <path d="M16 3.13a4 4 0 010 7.75" />
                </svg>
              </div>
              <div className="stat-card__content">
                <span className="stat-card__label">Total Students</span>
                <span className="stat-card__value">
                  {overview?.totalStudents || 0}
                </span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card__icon stat-card__icon--secondary">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              </div>
              <div className="stat-card__content">
                <span className="stat-card__label">System-wide Hours</span>
                <span className="stat-card__value">
                  {overview?.totalSystemHours || 0}
                </span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card__icon stat-card__icon--accent">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <div className="stat-card__content">
                <span className="stat-card__label">Total Records</span>
                <span className="stat-card__value">
                  {overview?.totalAttendanceRecords || 0}
                </span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card__icon stat-card__icon--info">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </div>
              <div className="stat-card__content">
                <span className="stat-card__label">Active Today</span>
                <span className="stat-card__value">
                  {overview?.activeTodayCount || 0}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Students Table */}
          <motion.div className="recent-logs" variants={fadeUp} custom={2}>
            <div className="recent-logs__header">
              <h3>Students</h3>
              <div className="search-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="search-box__icon">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  className="search-box__input"
                  type="text"
                  placeholder="Search students..."
                  value={search}
                  onChange={handleSearch}
                />
              </div>
            </div>

            {students.length === 0 ? (
              <div className="empty-state">
                <p>No students found.</p>
              </div>
            ) : (
              <>
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>School</th>
                        <th>Company</th>
                        <th>Hours</th>
                        <th>Progress</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((student) => (
                        <tr key={student._id}>
                          <td>
                            <div className="student-cell">
                              <div className="student-cell__avatar">
                                {student.fullName?.charAt(0)?.toUpperCase()}
                              </div>
                              <div>
                                <div className="student-cell__name">
                                  {student.fullName}
                                </div>
                                <div className="student-cell__email">
                                  {student.email}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>{student.school || '—'}</td>
                          <td>{student.companyName || '—'}</td>
                          <td>
                            {student.totalRenderedHours} / {student.requiredHours}
                          </td>
                          <td>
                            <div className="progress-bar progress-bar--sm">
                              <div
                                className="progress-bar__fill"
                                style={{
                                  width: `${Math.min(student.progressPercent, 100)}%`,
                                }}
                              />
                            </div>
                            <span className="progress-text">
                              {student.progressPercent}%
                            </span>
                          </td>
                          <td>
                            <div className="action-btns">
                              <button
                                className="btn btn--ghost btn--sm"
                                onClick={() =>
                                  navigate(`/admin/students/${student._id}`)
                                }
                              >
                                View
                              </button>
                              <button
                                className="btn btn--ghost btn--sm"
                                onClick={() => handleDownloadReport(student._id)}
                              >
                                PDF
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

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
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

export default AdminDashboard;
