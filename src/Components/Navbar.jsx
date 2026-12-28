/**
 * NEEL DARJI – Investor Portal
 * File: src/Components/Navbar.jsx
 * 
 * Minimal, responsive navigation header:
 * - Left: ND monogram logo, NEEL DARJI, Investor Portal
 * - Center: Main navigation (Documents & KYC, Portfolio Holdings, Capital Calls)
 *           or Home section links on landing page
 * - Right: Segmented Investor / Reviewer workspace switcher (authorized workspaces only),
 *          notification bell dropdown, and user profile menu
 */

import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  FiHome,
  FiInfo,
  FiMail,
  FiUser,
  FiBell,
  FiChevronDown,
  FiMenu,
  FiX,
  FiCheckCircle,
  FiClock,
  FiAlertTriangle,
  FiShield,
  FiLock,
  FiPieChart,
  FiDollarSign,
  FiFileText
} from 'react-icons/fi';
import { LuShieldCheck } from 'react-icons/lu';
import '../Styles/Components/navbar.css';
import '../Styles/Components/RoleSwitcher.css';

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    title: 'Aadhaar Card Verified',
    desc: 'Compliance desk has approved your identity record.',
    time: '12m ago',
    type: 'success',
    unread: true
  },
  {
    id: 2,
    title: 'PAN Card Under Review',
    desc: 'Assigned to compliance officer Sarah Vance for inspection.',
    time: '1h ago',
    type: 'info',
    unread: true
  },
  {
    id: 3,
    title: 'Passport Scan Rejected',
    desc: 'MRZ barcode blurred. Please review audit reason and re-upload.',
    time: '3h ago',
    type: 'warning',
    unread: true
  },
  {
    id: 4,
    title: 'Q1 2026 Valuation Pack Available',
    desc: 'Audited financial statements and NAV statements are now ready.',
    time: '1d ago',
    type: 'info',
    unread: false
  }
];

const Navbar = ({
  pendingReviewCount = 0,
  authorizedWorkspaces = ['investor', 'reviewer'],
  sessionProfiles = {}
}) => {
  const location = useLocation();
  const navigate = useNavigate();

  const isHomePage = location.pathname === '/';
  const isReviewerPath = location.pathname.startsWith('/reviewer');

  const canAccessInvestor = authorizedWorkspaces.includes('investor');
  const canAccessReviewer = authorizedWorkspaces.includes('reviewer');
  const hasMultipleWorkspaces = canAccessInvestor && canAccessReviewer;

  const activeProfile = isReviewerPath
    ? sessionProfiles.reviewer || {
        name: 'Sarah Vance',
        initials: 'SV',
        role: 'Senior Compliance Officer',
        accountLabel: 'Compliance Officer #CO-8910',
        email: ''
      }
    : sessionProfiles.investor || {
        name: 'David Jenkins',
        initials: 'DJ',
        role: 'Accredited LP Investor',
        accountLabel: 'Account #DJ-7729-LP • Series A',
        email: 'david.jenkins@jenkins-holdings.com'
      };

  const [activeSection, setActiveSection] = useState('home');
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  const unreadNotificationCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    if (!isHomePage) return;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      const contactEl = document.getElementById('contact');
      const aboutEl = document.getElementById('about');

      if (contactEl && scrollY + 350 >= contactEl.offsetTop) {
        setActiveSection('contact');
      } else if (aboutEl && scrollY + 350 >= aboutEl.offsetTop) {
        setActiveSection('about');
      } else {
        setActiveSection('home');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isHomePage]);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setIsNotificationOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsNotificationOpen(false);
        setIsProfileOpen(false);
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const closeAllMenus = () => {
    setIsMobileMenuOpen(false);
    setIsNotificationOpen(false);
    setIsProfileOpen(false);
  };

  const handleScrollToSection = (sectionId) => {
    closeAllMenus();
    setActiveSection(sectionId);
    if (!isHomePage) {
      navigate('/#' + sectionId);
      return;
    }
    if (sectionId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const renderWorkspaceSwitcher = (isMobile = false) => {
    if (!hasMultipleWorkspaces) {
      return (
        <span className="workspace-single-badge">
          {canAccessReviewer ? <LuShieldCheck aria-hidden="true" /> : <FiUser aria-hidden="true" />}
          <span>{canAccessReviewer ? 'Reviewer' : 'Investor'}</span>
        </span>
      );
    }

    return (
      <div
        className={`workspace-switcher ${isMobile ? 'mobile' : ''}`}
        role="tablist"
        aria-label="Workspace switcher"
      >
        <button
          type="button"
          role="tab"
          aria-selected={!isReviewerPath}
          className={`workspace-tab investor ${!isReviewerPath ? 'active' : ''}`}
          onClick={() => {
            closeAllMenus();
            navigate('/documents');
          }}
        >
          <FiUser aria-hidden="true" />
          <span>Investor</span>
          {!isReviewerPath && <span className="workspace-active-dot" aria-hidden="true" />}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={isReviewerPath}
          className={`workspace-tab reviewer ${isReviewerPath ? 'active' : ''}`}
          onClick={() => {
            closeAllMenus();
            navigate('/reviewer');
          }}
        >
          <LuShieldCheck aria-hidden="true" />
          <span>Reviewer</span>
          {pendingReviewCount > 0 && (
            <span className="workspace-queue-pill" title={`${pendingReviewCount} pending review`}>
              {pendingReviewCount}
            </span>
          )}
          {isReviewerPath && <span className="workspace-active-dot" aria-hidden="true" />}
        </button>
      </div>
    );
  };

  return (
    <header className="navbar" role="banner">
      <div className="navbar-container">
        {/* LEFT: Brand Logo */}
        <NavLink
          to="/"
          className="navbar-brand"
          title="NEEL DARJI | Investor Portal"
          onClick={() => {
            closeAllMenus();
            if (isHomePage) {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
        >
          <div className="brand-logo-icon" aria-hidden="true">
            <span className="brand-logo-monogram">ND</span>
          </div>
          <div className="brand-text">
            <span className="brand-title">NEEL DARJI</span>
            <span className="brand-subtitle">INVESTOR PORTAL</span>
          </div>
        </NavLink>

        {/* CENTER: Main Navigation */}
        {isHomePage ? (
          <nav className="navbar-nav-links" aria-label="Home Navigation">
            <button
              type="button"
              className={`nav-link ${activeSection === 'home' ? 'active' : ''}`}
              onClick={() => handleScrollToSection('home')}
            >
              <FiHome aria-hidden="true" />
              <span>Home</span>
            </button>
            <button
              type="button"
              className={`nav-link ${activeSection === 'about' ? 'active' : ''}`}
              onClick={() => handleScrollToSection('about')}
            >
              <FiInfo aria-hidden="true" />
              <span>About</span>
            </button>
            <button
              type="button"
              className={`nav-link ${activeSection === 'contact' ? 'active' : ''}`}
              onClick={() => handleScrollToSection('contact')}
            >
              <FiMail aria-hidden="true" />
              <span>Contact Us</span>
            </button>
          </nav>
        ) : (
          <nav className="navbar-nav-links" aria-label="Portal Navigation">
            <NavLink
              to="/documents"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={closeAllMenus}
            >
              <FiFileText aria-hidden="true" />
              <span>Documents &amp; KYC</span>
            </NavLink>
            <NavLink
              to="/holdings"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={closeAllMenus}
            >
              <FiPieChart aria-hidden="true" />
              <span>Portfolio Holdings</span>
            </NavLink>
            <NavLink
              to="/capital-calls"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={closeAllMenus}
            >
              <FiDollarSign aria-hidden="true" />
              <span>Capital Calls</span>
            </NavLink>
          </nav>
        )}

        {/* RIGHT: Workspace Switcher, Notifications, Profile */}
        <div className="navbar-actions">
          {!isHomePage && (
            <>
              <div className="navbar-workspace-desktop">
                {renderWorkspaceSwitcher(false)}
              </div>

              <div className="navbar-divider" aria-hidden="true" />

              {/* Notifications */}
              <div className="notification-wrapper" ref={notificationRef}>
                <button
                  type="button"
                  className={`notification-bell-btn ${isNotificationOpen ? 'active' : ''}`}
                  onClick={() => {
                    setIsNotificationOpen((prev) => !prev);
                    setIsProfileOpen(false);
                  }}
                  aria-label="Toggle notifications"
                  aria-expanded={isNotificationOpen}
                >
                  <FiBell aria-hidden="true" />
                  {unreadNotificationCount > 0 && (
                    <span className="bell-badge-dot" aria-hidden="true" />
                  )}
                </button>

                {isNotificationOpen && (
                  <div className="dropdown-panel notification-dropdown" role="region" aria-label="Notifications">
                    <div className="dropdown-header">
                      <div className="dropdown-title-group">
                        <span className="dropdown-title">Notifications</span>
                        <span className="dropdown-counter">{unreadNotificationCount} unread</span>
                      </div>
                      {unreadNotificationCount > 0 && (
                        <button
                          type="button"
                          className="btn-text-action"
                          onClick={handleMarkAllRead}
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="notification-list">
                      {notifications.map((item) => (
                        <div
                          key={item.id}
                          className={`notification-item ${item.unread ? 'unread' : ''}`}
                        >
                          <div className={`notification-icon-pill ${item.type}`} aria-hidden="true">
                            {item.type === 'success' && <FiCheckCircle />}
                            {item.type === 'warning' && <FiAlertTriangle />}
                            {item.type === 'info' && <FiClock />}
                          </div>
                          <div className="notification-details">
                            <div className="notification-item-title">{item.title}</div>
                            <div className="notification-item-desc">{item.desc}</div>
                            <div className="notification-item-time">{item.time}</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="dropdown-footer">
                      <span>NEEL DARJI Compliance Bureau</span>
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Dropdown */}
              <div className="profile-wrapper" ref={profileRef}>
                <button
                  type="button"
                  className={`user-profile-menu ${isProfileOpen ? 'active' : ''}`}
                  onClick={() => {
                    setIsProfileOpen((prev) => !prev);
                    setIsNotificationOpen(false);
                  }}
                  aria-label="Toggle user profile menu"
                  aria-expanded={isProfileOpen}
                >
                  <div className="user-avatar" aria-hidden="true">
                    {activeProfile.initials}
                  </div>
                  <div className="user-info">
                    <span className="user-name">{activeProfile.name}</span>
                    <span className="user-role">{activeProfile.role}</span>
                  </div>
                  <FiChevronDown
                    className={`user-dropdown-icon ${isProfileOpen ? 'rotated' : ''}`}
                    aria-hidden="true"
                  />
                </button>

                {isProfileOpen && (
                  <div className="dropdown-panel profile-dropdown" role="menu" aria-label="User Account">
                    <div className="profile-dropdown-header">
                      <div className="profile-header-avatar" aria-hidden="true">
                        {activeProfile.initials}
                      </div>
                      <div className="profile-header-meta">
                        <div className="profile-header-name">{activeProfile.name}</div>
                        {activeProfile.email && (
                          <div className="profile-header-email">{activeProfile.email}</div>
                        )}
                        <span className="profile-account-pill">
                          <FiShield aria-hidden="true" />
                          <span>{activeProfile.accountLabel}</span>
                        </span>
                      </div>
                    </div>

                    <div className="profile-menu-links">
                      {hasMultipleWorkspaces && (
                        <button
                          type="button"
                          className="profile-menu-item"
                          onClick={() => {
                            setIsProfileOpen(false);
                            navigate(isReviewerPath ? '/documents' : '/reviewer');
                          }}
                        >
                          {isReviewerPath ? (
                            <FiUser aria-hidden="true" />
                          ) : (
                            <LuShieldCheck aria-hidden="true" />
                          )}
                          <span>Switch to {isReviewerPath ? 'Investor Workspace' : 'Reviewer Workspace'}</span>
                        </button>
                      )}
                      <div className="profile-menu-item disabled">
                        <FiShield aria-hidden="true" />
                        <span>KYC &amp; AML Verified: Tier-1</span>
                      </div>
                      <div className="profile-menu-item disabled">
                        <FiLock aria-hidden="true" />
                        <span>Encrypted Session Active</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="mobile-hamburger-btn"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle mobile navigation menu"
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="mobile-nav-drawer" role="region" aria-label="Mobile Navigation Drawer">
          {isHomePage ? (
            <nav className="mobile-nav-links">
              <button
                type="button"
                className={`mobile-nav-link ${activeSection === 'home' ? 'active' : ''}`}
                onClick={() => handleScrollToSection('home')}
              >
                <FiHome aria-hidden="true" />
                <span>Home</span>
              </button>
              <button
                type="button"
                className={`mobile-nav-link ${activeSection === 'about' ? 'active' : ''}`}
                onClick={() => handleScrollToSection('about')}
              >
                <FiInfo aria-hidden="true" />
                <span>About</span>
              </button>
              <button
                type="button"
                className={`mobile-nav-link ${activeSection === 'contact' ? 'active' : ''}`}
                onClick={() => handleScrollToSection('contact')}
              >
                <FiMail aria-hidden="true" />
                <span>Contact Us</span>
              </button>
            </nav>
          ) : (
            <>
              <div>
                <div className="mobile-section-label">Workspace</div>
                {renderWorkspaceSwitcher(true)}
              </div>

              <div>
                <div className="mobile-section-label">Navigation</div>
                <nav className="mobile-nav-links">
                  <NavLink
                    to="/documents"
                    className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
                    onClick={closeAllMenus}
                  >
                    <FiFileText aria-hidden="true" />
                    <span>Documents &amp; KYC</span>
                  </NavLink>
                  <NavLink
                    to="/holdings"
                    className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
                    onClick={closeAllMenus}
                  >
                    <FiPieChart aria-hidden="true" />
                    <span>Portfolio Holdings</span>
                  </NavLink>
                  <NavLink
                    to="/capital-calls"
                    className={({ isActive }) => `mobile-nav-link ${isActive ? 'active' : ''}`}
                    onClick={closeAllMenus}
                  >
                    <FiDollarSign aria-hidden="true" />
                    <span>Capital Calls</span>
                  </NavLink>
                </nav>
              </div>
            </>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
