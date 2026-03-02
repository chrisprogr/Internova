import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import PublicNavbar from '../components/PublicNavbar';
import '../styles/landing.css';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.12, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

const team = [
  { name: 'Student Interns', role: 'Track your daily attendance and hour progress effortlessly' },
  { name: 'Coordinators', role: 'Monitor all interns from a single, powerful admin dashboard' },
  { name: 'Companies', role: 'Receive professional attendance reports without any extra work' },
];

const values = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
    title: 'Simplicity First',
    desc: 'No bloated features. Every button, every screen is designed with purpose — making internship tracking feel natural.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
    title: 'Accuracy Matters',
    desc: 'Precise hour calculations, timestamped records, and automated reports ensure data you can trust and submit confidently.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
      </svg>
    ),
    title: 'Accessible Anywhere',
    desc: 'Cloud-based and responsive. Whether you\'re on campus, at the office, or on the go — Internova is always with you.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0110 0v4" />
      </svg>
    ),
    title: 'Privacy & Security',
    desc: 'Your data is protected with industry-standard encryption. We never share your information with third parties.',
  },
];

function About() {
  return (
    <div className="landing">
      <PublicNavbar />

      {/* ─── Hero ─────────────────────────────────── */}
      <section className="about-hero">
        <motion.div
          className="section-container"
          initial="hidden"
          animate="visible"
          variants={stagger}
        >
          <motion.span className="section-tag" variants={fadeUp}>About Internova</motion.span>
          <motion.h1 className="about-hero__title" variants={fadeUp} custom={1}>
            Built for Interns,<br />
            <span className="hero__title-accent">By People Who Care</span>
          </motion.h1>
          <motion.p className="about-hero__desc" variants={fadeUp} custom={2}>
            Internova was born from a simple idea: internship tracking shouldn&apos;t be a pain.
            We created a platform that replaces spreadsheets, paper logs, and manual calculations
            with a modern, intuitive system that students and coordinators actually enjoy using.
          </motion.p>
        </motion.div>
      </section>

      {/* ─── Mission ──────────────────────────────── */}
      <section className="about-mission">
        <div className="section-container">
          <motion.div
            className="mission-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={stagger}
          >
            <motion.div className="mission-card" variants={fadeUp}>
              <div className="mission-card__icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                  <line x1="9" y1="9" x2="9.01" y2="9" />
                  <line x1="15" y1="9" x2="15.01" y2="9" />
                </svg>
              </div>
              <h3>Our Mission</h3>
              <p>
                To empower every student intern with a reliable, beautiful tool for tracking
                their work hours — making compliance simple and progress visible.
              </p>
            </motion.div>
            <motion.div className="mission-card" variants={fadeUp}>
              <div className="mission-card__icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z" />
                  <path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z" />
                </svg>
              </div>
              <h3>Our Vision</h3>
              <p>
                A world where every internship program has access to modern attendance
                management — free, accessible, and designed with care.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ─── Who It's For ─────────────────────────── */}
      <section className="about-audience">
        <div className="section-container">
          <motion.div
            className="section-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={fadeUp}
          >
            <span className="section-tag">Who It&apos;s For</span>
            <h2 className="section-title">Built for Everyone in the Internship Ecosystem</h2>
          </motion.div>

          <motion.div
            className="audience-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={stagger}
          >
            {team.map((person, i) => (
              <motion.div key={i} className="audience-card" variants={fadeUp} custom={i}>
                <div className="audience-card__avatar">
                  {person.name.charAt(0)}
                </div>
                <h3 className="audience-card__name">{person.name}</h3>
                <p className="audience-card__role">{person.role}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── Values ───────────────────────────────── */}
      <section className="about-values">
        <div className="section-container">
          <motion.div
            className="section-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={fadeUp}
          >
            <span className="section-tag">Our Values</span>
            <h2 className="section-title">What We Stand For</h2>
          </motion.div>

          <motion.div
            className="values-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={stagger}
          >
            {values.map((value, i) => (
              <motion.div
                key={i}
                className="value-card"
                variants={fadeUp}
                custom={i}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
              >
                <div className="value-card__icon">{value.icon}</div>
                <h3 className="value-card__title">{value.title}</h3>
                <p className="value-card__desc">{value.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── CTA ──────────────────────────────────── */}
      <section className="cta-section">
        <motion.div
          className="cta-container"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeUp}
        >
          <div className="cta-bg" />
          <h2 className="cta__title">Start Your Journey</h2>
          <p className="cta__desc">
            Create your account in seconds and experience hassle-free internship tracking.
          </p>
          <div className="cta__actions">
            <Link to="/register" className="btn btn--cta-primary">
              Get Started
              <svg viewBox="0 0 20 20" fill="currentColor" style={{ width: 16, height: 16 }}>
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* ─── Footer ───────────────────────────────── */}
      <footer className="landing-footer">
        <div className="footer-container">
          <div className="footer__cols">
            <div>
              <h4 className="footer__col-title">About Internova</h4>
              <p className="footer__about-text">
                Internova helps students track and recognize the time
                they work hard to complete their OJT or internship.
              </p>
            </div>
            <div>
              <h4 className="footer__col-title">Quick Links</h4>
              <div className="footer__col-links">
                <Link to="/">Home</Link>
                <Link to="/about">About</Link>
                <Link to="/login">Sign In</Link>
              </div>
            </div>
            <div>
              <h4 className="footer__col-title">Legal</h4>
              <div className="footer__col-links">
                <a href="#">Terms of Service</a>
                <a href="#">Privacy Policy</a>
                <a href="#">Cookie Policy</a>
              </div>
            </div>
            <div>
              <h4 className="footer__col-title">Connect</h4>
              <div className="footer__col-links">
                <a href="#">Facebook</a>
                <a href="#">Instagram</a>
                <a href="#">TikTok</a>
              </div>
            </div>
          </div>
          <div className="footer__bottom">
            <p className="footer__copy">&copy; {new Date().getFullYear()} Internova. All rights reserved.</p>
            <p className="footer__dev">Developed by Russell Aguilar</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default About;
