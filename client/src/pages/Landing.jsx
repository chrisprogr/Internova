import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PublicNavbar from '../components/PublicNavbar';
import '../styles/landing.css';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.15, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

const stagger = {
  visible: { transition: { staggerChildren: 0.12 } },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.85 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.6, ease: 'easeOut' } },
};

const features = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
    title: 'Real-Time Tracking',
    desc: 'Clock in and out with precision. Every hour of your internship is automatically recorded and calculated.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    ),
    title: 'PDF Reports',
    desc: 'Generate professional PDF attendance reports instantly — perfect for academic submission and company records.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    ),
    title: 'Progress Monitoring',
    desc: 'Visual progress bars show exactly how many hours you\'ve rendered versus your required total at a glance.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 00-3-3.87" />
        <path d="M16 3.13a4 4 0 010 7.75" />
      </svg>
    ),
    title: 'Admin Dashboard',
    desc: 'Coordinators get a bird\'s-eye view of all interns — search, filter, monitor progress, and generate reports.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0110 0v4" />
      </svg>
    ),
    title: 'Secure & Private',
    desc: 'Enterprise-grade security with JWT authentication, encrypted passwords, and rate-limited APIs.',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
        <line x1="8" y1="21" x2="16" y2="21" />
        <line x1="12" y1="17" x2="12" y2="21" />
      </svg>
    ),
    title: 'Responsive Design',
    desc: 'Beautiful on every device — desktop, tablet, or phone. Your data goes where you go.',
  },
];

const howItWorks = [
  {
    num: '1',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
    title: 'Create an Account',
    desc: 'Register with just your email, school, and internship details.',
  },
  {
    num: '2',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <line x1="16" y1="2" x2="16" y2="6" />
        <line x1="8" y1="2" x2="8" y2="6" />
        <line x1="3" y1="10" x2="21" y2="10" />
      </svg>
    ),
    title: 'Set Your Goals',
    desc: 'Define your required hours, internship requirements and goals.',
  },
  {
    num: '3',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
    title: 'Track Your Time',
    desc: 'Clock in and out daily using our easy-to-use interface.',
  },
  {
    num: '4',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
    title: 'Get Certified',
    desc: 'Download reports and receive certificates upon completion.',
  },
];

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

function Landing() {
  const [showScroll, setShowScroll] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShowScroll(window.scrollY > 400);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <div className="landing">
      <PublicNavbar />

      {/* ─── Hero Section ─────────────────────────── */}
      <section className="hero" id="home">
        <motion.div
          className="hero__content"
          initial="hidden"
          animate="visible"
          variants={stagger}
        >
          <motion.div className="hero__badge" variants={fadeUp} custom={0}>
            Internship Monitoring System
          </motion.div>

          <motion.h1 className="hero__title" variants={fadeUp} custom={1}>
            Track Your Internship{' '}
            <span className="hero__title-accent">Hours</span>{' '}
            With Confidence
          </motion.h1>

          <motion.p className="hero__subtitle" variants={fadeUp} custom={2}>
            Internova makes attendance tracking effortless. Clock in, monitor your progress,
            and generate professional reports — all in one beautifully designed platform.
          </motion.p>

          <motion.div className="hero__actions" variants={fadeUp} custom={3}>
            <Link to="/register" className="btn btn--hero-primary">
              Get Started
              <svg viewBox="0 0 20 20" fill="currentColor" className="btn__arrow">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </Link>
            <a href="#about" className="btn btn--hero-outline">
              Learn More
            </a>
          </motion.div>
        </motion.div>
      </section>

      {/* ─── About Section ────────────────────────── */}
      <section className="about-hero" id="about">
        <motion.div
          className="section-container"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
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
            <motion.div className="mission-card" variants={fadeUp}
              whileHover={{ y: -6, boxShadow: '0 12px 30px rgba(0,0,0,0.08)', transition: { duration: 0.25 } }}
            >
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
            <motion.div className="mission-card" variants={fadeUp}
              whileHover={{ y: -6, boxShadow: '0 12px 30px rgba(0,0,0,0.08)', transition: { duration: 0.25 } }}
            >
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
              <motion.div key={i} className="audience-card" variants={fadeUp} custom={i}
                whileHover={{ y: -6, boxShadow: '0 12px 30px rgba(0,0,0,0.08)', transition: { duration: 0.25 } }}
              >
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

      {/* ─── Features Section ─────────────────────── */}
      <section className="features-section" id="features">
        <div className="section-container">
          <motion.div
            className="section-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={fadeUp}
          >
            <span className="section-tag">Features</span>
            <h2 className="section-title">Everything You Need to Succeed</h2>
            <p className="section-desc">
              Designed specifically for interns and coordinators, Internova streamlines
              every aspect of internship attendance management.
            </p>
          </motion.div>

          <motion.div
            className="features-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={stagger}
          >
            {features.map((feature, i) => (
              <motion.div
                key={i}
                className="feature-card"
                variants={scaleIn}
                whileHover={{ y: -8, boxShadow: '0 16px 40px rgba(0,0,0,0.1)', transition: { duration: 0.3 } }}
              >
                <div className="feature-card__icon">{feature.icon}</div>
                <h3 className="feature-card__title">{feature.title}</h3>
                <p className="feature-card__desc">{feature.desc}</p>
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
                whileHover={{ y: -8, boxShadow: '0 16px 40px rgba(0,0,0,0.1)', transition: { duration: 0.3 } }}
              >
                <div className="value-card__icon">{value.icon}</div>
                <h3 className="value-card__title">{value.title}</h3>
                <p className="value-card__desc">{value.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── How It Works ─────────────────────────── */}
      <section className="how-section" id="how-it-works">
        <div className="section-container">
          <motion.div
            className="section-header"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            variants={fadeUp}
          >
            <span className="section-tag">How It Works</span>
            <h2 className="section-title">Simple as 1-2-3-4</h2>
            <p className="section-desc">
              Get started in minutes. No complicated setup, no learning curve.
            </p>
          </motion.div>

          <motion.div
            className="steps-grid"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-50px' }}
            variants={stagger}
          >
            {howItWorks.map((item, i) => (
              <motion.div key={i} className="step-card" variants={fadeUp} custom={i}
                whileHover={{ y: -8, boxShadow: '0 16px 40px rgba(0,0,0,0.1)', transition: { duration: 0.3 } }}
              >
                <div className="step-card__number">{item.num}</div>
                <div className="step-card__icon">{item.icon}</div>
                <h3 className="step-card__title">{item.title}</h3>
                <p className="step-card__desc">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ─── CTA Section ──────────────────────────── */}
      <section className="cta-section">
        <motion.div
          className="cta-container"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          variants={fadeUp}
        >
          <div className="cta-bg" />
          <h2 className="cta__title">Ready for your internship journey?</h2>
          <p className="cta__desc">
            Be among the first students to use a smarter way to track and manage
            internship progress.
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
                <a href="#home">Home</a>
                <a href="#about">About</a>
                <a href="#features">Features</a>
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
            <p className="footer__dev">Developed by Christopher Solis</p>
          </div>
        </div>
      </footer>

      {/* ─── Scroll to Top ────────────────────────── */}
      {showScroll && (
        <motion.button
          className="scroll-top"
          onClick={scrollToTop}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          aria-label="Scroll to top"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="18 15 12 9 6 15" />
          </svg>
        </motion.button>
      )}
    </div>
  );
}

export default Landing;
