/**
 * NEEL DARJI – Investor Portal
 * File: src/App.jsx
 * 
 * Master Application Shell with React Router DOM:
 * - Route: / -> Home (Landing Page)
 * - Route: /documents -> InvestorDashboard (Documents & KYC)
 * - Route: /holdings -> Holdings (Asset Allocation & Portfolio NAV)
 * - Route: /capital-calls -> CapitalCalls (Drawdowns & Wire Notices)
 * - Route: /reviewer -> ReviewerDashboard (Compliance Audit Desk - guarded by workspace access)
 */

import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import Navbar from './Components/Navbar.jsx';
import Home from './Pages/Home.jsx';
import InvestorDashboard from './Pages/InvestorDashboard.jsx';
import ReviewerDashboard from './Pages/ReviewerDashboard.jsx';
import Holdings from './Pages/Holdings.jsx';
import CapitalCalls from './Pages/CapitalCalls.jsx';
import { useDocuments } from './Hooks/useDocuments.js';
import { 
  FiShield, 
  FiLock, 
  FiMapPin, 
  FiClock,
  FiChevronRight
} from 'react-icons/fi';
import './App.css';

const CURRENT_YEAR = 2026;

/**
 * Current demo session metadata.
 * NOTE: This frontend-only repository has no backend authentication service yet.
 * Replace `authorizedWorkspaces` with server-verified session claims when integrating an API.
 */
const CURRENT_SESSION = {
  authorizedWorkspaces: ['investor', 'reviewer'],
  investor: {
    name: 'David Jenkins',
    initials: 'DJ',
    role: 'Accredited LP Investor',
    accountLabel: 'Account #DJ-7729-LP • Series A',
    email: 'david.jenkins@jenkins-holdings.com'
  },
  reviewer: {
    name: 'Sarah Vance',
    initials: 'SV',
    role: 'Senior Compliance Officer',
    accountLabel: 'Compliance Officer #CO-8910',
    email: ''
  }
};

function App() {
  const {
    documents,
    stats,
    actionNotification,
    clearNotification,
    uploadDocument,
    replaceDocument,
    removeDocument,
    startReview,
    verifyDocument,
    rejectDocument
  } = useDocuments();

  const canAccessReviewer = CURRENT_SESSION.authorizedWorkspaces.includes('reviewer');
  const pendingReviewerCount = stats.uploaded + stats.underReview;

  return (
    <div className="app-container">
      {/* Universal Institutional Navbar */}
      <Navbar
        pendingReviewCount={pendingReviewerCount}
        authorizedWorkspaces={CURRENT_SESSION.authorizedWorkspaces}
        sessionProfiles={CURRENT_SESSION}
      />

      {/* Main Routed Views */}
      <div className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/documents"
            element={
              <InvestorDashboard
                documents={documents}
                stats={stats}
                actionNotification={actionNotification}
                onClearNotification={clearNotification}
                onUploadDocument={uploadDocument}
                onReplaceDocument={replaceDocument}
                onRemoveDocument={removeDocument}
              />
            }
          />

          <Route path="/holdings" element={<Holdings />} />

          <Route path="/capital-calls" element={<CapitalCalls />} />

          <Route
            path="/reviewer"
            element={
              canAccessReviewer ? (
                <ReviewerDashboard
                  documents={documents}
                  stats={stats}
                  actionNotification={actionNotification}
                  onClearNotification={clearNotification}
                  onStartReview={startReview}
                  onVerifyDocument={verifyDocument}
                  onRejectDocument={rejectDocument}
                />
              ) : (
                <Navigate to="/documents" replace />
              )
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>

      {/* Compact 3-Section Global Footer */}
      <footer className="app-footer" role="contentinfo">
        <div className="footer-container">
          <div className="footer-top-grid">
            {/* Section 1: Branding */}
            <div className="footer-brand-col">
              <Link to="/" className="footer-brand-header">
                <div className="footer-logo-icon" aria-hidden="true">
                  <span className="footer-logo-monogram">ND</span>
                </div>
                <div>
                  <div className="footer-brand-title">NEEL DARJI</div>
                  <div className="footer-brand-subtitle">Investor Document Management Portal</div>
                </div>
              </Link>
              <p className="footer-brand-desc">
                Institutional-grade investor document management and KYC compliance infrastructure for accredited limited partners, family offices, and fund managers.
              </p>
              <div className="footer-badges">
                <span className="security-badge">
                  <FiShield aria-hidden="true" />
                  <span>Encrypted Session</span>
                </span>
                <span className="security-badge">
                  <FiLock aria-hidden="true" />
                  <span>KYC / AML Compliance</span>
                </span>
              </div>
            </div>

            {/* Section 2: Navigation */}
            <div className="footer-nav-col">
              <h4 className="footer-col-title">Navigation</h4>
              <ul className="footer-nav-list">
                <li>
                  <Link to="/" className="footer-nav-link">
                    <FiChevronRight aria-hidden="true" />
                    <span>Home</span>
                  </Link>
                </li>
                <li>
                  <Link to="/documents" className="footer-nav-link">
                    <FiChevronRight aria-hidden="true" />
                    <span>Documents &amp; KYC</span>
                  </Link>
                </li>
                <li>
                  <Link to="/holdings" className="footer-nav-link">
                    <FiChevronRight aria-hidden="true" />
                    <span>Portfolio Holdings</span>
                  </Link>
                </li>
                <li>
                  <Link to="/capital-calls" className="footer-nav-link">
                    <FiChevronRight aria-hidden="true" />
                    <span>Capital Calls</span>
                  </Link>
                </li>
                {canAccessReviewer && (
                  <li>
                    <Link to="/reviewer" className="footer-nav-link">
                      <FiChevronRight aria-hidden="true" />
                      <span>Compliance Review Desk</span>
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            {/* Section 3: Contact */}
            <div className="footer-contact-col">
              <h4 className="footer-col-title">Contact</h4>
              <p className="footer-contact-text">
                Direct assistance for LP onboarding, compliance verification, and capital call notices.
              </p>
              <div className="footer-contact-details">
                <div className="contact-item">
                  <FiMapPin aria-hidden="true" />
                  <span>100 Financial District Blvd, Suite 4200, New York, NY</span>
                </div>
                <div className="contact-item">
                  <FiClock aria-hidden="true" />
                  <span>Desk Hours: Mon–Fri, 08:00–18:00 EST</span>
                </div>
              </div>
            </div>
          </div>

          {/* Compact Copyright Bottom Bar */}
          <div className="footer-bottom-bar">
            <div className="footer-copyright">
              &copy; {CURRENT_YEAR} NEEL DARJI. All rights reserved. NEEL DARJI Investor Portal is a private, confidential LP communications system.
            </div>
            <div className="footer-disclaimers">
              <span>Confidential &amp; Proprietary</span>
              <span className="footer-dot">•</span>
              <span>Investor Document Management Portal</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
