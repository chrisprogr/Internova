import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import logo from '../assets/internova_logo-removebg-preview.png';
import '../styles/landing.css';

function PublicNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const location = useLocation();

  /* Track which section is in view */
  useEffect(() => {
    if (location.pathname !== '/') return;
    const ids = ['home', 'about', 'features', 'how-it-works'];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: '-40% 0px -55% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [location.pathname]);

  const scrollTo = (id) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const isOnLanding = location.pathname === '/';

  return (
    <motion.nav
      className="pub-nav"
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      <div className="pub-nav__inner">
        <a
          href="#home"
          className="pub-nav__brand"
          onClick={(e) => { e.preventDefault(); scrollTo('home'); }}
        >
          <img src={logo} alt="Internova" className="pub-nav__icon" />
          <span className="pub-nav__name">Internova</span>
        </a>

        <div className="pub-nav__links">
          {isOnLanding ? (
            <>
              <a
                href="#about"
                className={`pub-nav__link ${activeSection === 'about' ? 'pub-nav__link--active' : ''}`}
                onClick={(e) => { e.preventDefault(); scrollTo('about'); }}
              >
                About
              </a>
              <a
                href="#features"
                className={`pub-nav__link ${activeSection === 'features' ? 'pub-nav__link--active' : ''}`}
                onClick={(e) => { e.preventDefault(); scrollTo('features'); }}
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className={`pub-nav__link ${activeSection === 'how-it-works' ? 'pub-nav__link--active' : ''}`}
                onClick={(e) => { e.preventDefault(); scrollTo('how-it-works'); }}
              >
                How It Works
              </a>
            </>
          ) : (
            <>
              <Link to="/" className="pub-nav__link">Home</Link>
              <Link to="/" className="pub-nav__link">About</Link>
              <Link to="/" className="pub-nav__link">Features</Link>
            </>
          )}
        </div>

        <div className="pub-nav__actions">
          <Link to="/login" className="pub-nav__action-btn pub-nav__action-btn--ghost">
            Log in
          </Link>
          <Link to="/register" className="pub-nav__action-btn pub-nav__action-btn--primary">
            Get Started
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          className="pub-nav__toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span className={`pub-nav__hamburger ${menuOpen ? 'pub-nav__hamburger--open' : ''}`}>
            <span />
            <span />
            <span />
          </span>
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="pub-nav__mobile"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <a href="#home" className="pub-nav__mobile-link" onClick={(e) => { e.preventDefault(); scrollTo('home'); }}>Home</a>
            <a href="#about" className="pub-nav__mobile-link" onClick={(e) => { e.preventDefault(); scrollTo('about'); }}>About</a>
            <a href="#features" className="pub-nav__mobile-link" onClick={(e) => { e.preventDefault(); scrollTo('features'); }}>Features</a>
            <a href="#how-it-works" className="pub-nav__mobile-link" onClick={(e) => { e.preventDefault(); scrollTo('how-it-works'); }}>How It Works</a>
            <div className="pub-nav__mobile-actions">
              <Link to="/login" className="btn btn--outline btn--full" onClick={() => setMenuOpen(false)}>Log in</Link>
              <Link to="/register" className="btn btn--primary btn--full" onClick={() => setMenuOpen(false)}>Get Started</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

export default PublicNavbar;
