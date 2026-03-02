import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import illustrationVideo from '../assets/illustration.mp4';
import '../styles/auth.css';

const pageVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4 } },
  exit: { opacity: 0, transition: { duration: 0.2 } },
};

const slideRight = {
  hidden: { opacity: 0, x: 40 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.6, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] } },
};

const slideLeft = {
  hidden: { opacity: 0, x: -40 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] } },
};

function Register() {
  const { register } = useAuth();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    fullName: '',
    birthday: '',
    school: '',
    course: '',
    companyName: '',
    companyAddress: '',
    internshipRole: '',
    email: '',
    password: '',
    confirmPassword: '',
    requiredHours: 500,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
    setFieldErrors({ ...fieldErrors, [e.target.name]: '' });
  };

  const validateStep1 = () => {
    const errors = {};
    if (!form.fullName.trim()) errors.fullName = 'Full name is required';
    if (!form.school.trim()) errors.school = 'School is required';
    if (!form.course.trim()) errors.course = 'Course is required';
    if (!form.companyName.trim()) errors.companyName = 'Company name is required';
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = () => {
    const errors = {};
    if (!form.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      errors.email = 'Please enter a valid email';
    }
    if (!form.password) {
      errors.password = 'Password is required';
    } else if (form.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    if (form.password !== form.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    if (form.requiredHours < 1) {
      errors.requiredHours = 'Required hours must be positive';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNext = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleBack = () => {
    setStep(1);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateStep2()) return;

    setLoading(true);
    try {
      const { confirmPassword, ...submitData } = form;
      await register(submitData);
    } catch (err) {
      setError(
        err.friendlyMessage ||
          err.response?.data?.error ||
          err.response?.data?.errors?.[0]?.msg ||
          'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      className="auth-layout"
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {/* Left Panel — Illustration */}
      <motion.div className="auth-visual" variants={slideLeft} initial="hidden" animate="visible">
        <div className="auth-visual__content">
          <motion.video
            src={illustrationVideo}
            className="auth-visual__illustration"
            autoPlay
            loop
            muted
            playsInline
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
          />
        </div>
      </motion.div>

      {/* Right Panel — Register Card */}
      <div className="auth-panel">
        <motion.div
          className="auth-card auth-card--register"
          variants={slideRight}
          initial="hidden"
          animate="visible"
        >
          <div className="auth-card__header">
            <h2 className="auth-card__title">Create Account</h2>
            <p className="auth-card__desc">
              {step === 1
                ? 'Step 1: Personal & Internship Information'
                : 'Step 2: Account Credentials'}
            </p>

            {/* Step indicator */}
            <div className="step-indicator">
              <div className={`step-dot ${step >= 1 ? 'step-dot--active' : ''}`} />
              <div className="step-line" />
              <div className={`step-dot ${step >= 2 ? 'step-dot--active' : ''}`} />
            </div>
          </div>

          {error && (
            <div className="auth-alert auth-alert--error">
              <svg viewBox="0 0 20 20" fill="currentColor" className="auth-alert__icon">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
              <span>{error}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            {step === 1 && (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="fullName">Full Name</label>
                  <input
                    className={`form-input ${fieldErrors.fullName ? 'form-input--error' : ''}`}
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder=""
                    value={form.fullName}
                    onChange={handleChange}
                    autoFocus
                  />
                  {fieldErrors.fullName && (
                    <span className="form-error">{fieldErrors.fullName}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="birthday">Birthday</label>
                  <input
                    className="form-input"
                    id="birthday"
                    name="birthday"
                    type="date"
                    value={form.birthday}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="school">School</label>
                    <input
                      className={`form-input ${fieldErrors.school ? 'form-input--error' : ''}`}
                      id="school"
                      name="school"
                      type="text"
                      placeholder=""
                      value={form.school}
                      onChange={handleChange}
                    />
                    {fieldErrors.school && (
                      <span className="form-error">{fieldErrors.school}</span>
                    )}
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="course">Course</label>
                    <input
                      className={`form-input ${fieldErrors.course ? 'form-input--error' : ''}`}
                      id="course"
                      name="course"
                      type="text"
                      placeholder=""
                      value={form.course}
                      onChange={handleChange}
                    />
                    {fieldErrors.course && (
                      <span className="form-error">{fieldErrors.course}</span>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="companyName">Company Name</label>
                  <input
                    className={`form-input ${fieldErrors.companyName ? 'form-input--error' : ''}`}
                    id="companyName"
                    name="companyName"
                    type="text"
                    placeholder=""
                    value={form.companyName}
                    onChange={handleChange}
                  />
                  {fieldErrors.companyName && (
                    <span className="form-error">{fieldErrors.companyName}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="companyAddress">Company Address</label>
                  <input
                    className="form-input"
                    id="companyAddress"
                    name="companyAddress"
                    type="text"
                    placeholder=""
                    value={form.companyAddress}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="internshipRole">
                    Internship Role / Position
                  </label>
                  <input
                    className="form-input"
                    id="internshipRole"
                    name="internshipRole"
                    type="text"
                    placeholder=""
                    value={form.internshipRole}
                    onChange={handleChange}
                  />
                </div>

                <button
                  className="btn btn--primary btn--full"
                  type="button"
                  onClick={handleNext}
                >
                  Next
                </button>
              </>
            )}

            {step === 2 && (
              <>
                <div className="form-group">
                  <label className="form-label" htmlFor="email">Email Address</label>
                  <input
                    className={`form-input ${fieldErrors.email ? 'form-input--error' : ''}`}
                    id="email"
                    name="email"
                    type="email"
                    placeholder=""
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    autoFocus
                  />
                  {fieldErrors.email && (
                    <span className="form-error">{fieldErrors.email}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="password">Password</label>
                  <div className="form-input-wrapper">
                    <input
                      className={`form-input ${fieldErrors.password ? 'form-input--error' : ''}`}
                      id="password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder=""
                      value={form.password}
                      onChange={handleChange}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="form-input-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <span className="form-error">{fieldErrors.password}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="confirmPassword">
                    Confirm Password
                  </label>
                  <input
                    className={`form-input ${fieldErrors.confirmPassword ? 'form-input--error' : ''}`}
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder=""
                    value={form.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                  />
                  {fieldErrors.confirmPassword && (
                    <span className="form-error">{fieldErrors.confirmPassword}</span>
                  )}
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="requiredHours">
                    Total Required Hours
                  </label>
                  <input
                    className={`form-input ${fieldErrors.requiredHours ? 'form-input--error' : ''}`}
                    id="requiredHours"
                    name="requiredHours"
                    type="number"
                    min="1"
                    placeholder=""
                    value={form.requiredHours}
                    onChange={handleChange}
                  />
                  {fieldErrors.requiredHours && (
                    <span className="form-error">{fieldErrors.requiredHours}</span>
                  )}
                </div>

                <div className="form-actions">
                  <button
                    className="btn btn--outline"
                    type="button"
                    onClick={handleBack}
                  >
                    Back
                  </button>
                  <button
                    className="btn btn--primary"
                    type="submit"
                    disabled={loading}
                  >
                    {loading ? <span className="btn__spinner" /> : 'Create Account'}
                  </button>
                </div>
              </>
            )}
          </form>

          <div className="auth-card__footer">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="auth-link">
                Sign in
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default Register;
