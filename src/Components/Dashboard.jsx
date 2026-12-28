/**
 * NEEL DARJI – Investor Portal
 * File: src/Components/Dashboard.jsx
 * 
 * Compact Welcome & KYC Progress header paired with 4 horizontal KPI cards.
 */

import React from 'react';
import {
  FiFileText,
  FiClock,
  FiUploadCloud,
  FiCheckCircle,
  FiAward
} from 'react-icons/fi';
import '../Styles/Components/dashboard.css';

const Dashboard = ({
  title = 'Welcome back, David Jenkins',
  subtitle = 'Upload, verify, and maintain all mandatory identification, financial, and immigration records required for KYC approval.',
  pretitle = 'Investor Self-Service Portal',
  stats = { total: 0, pending: 0, uploaded: 0, underReview: 0, verified: 0, rejected: 0 }
}) => {
  const { total, pending, uploaded, underReview = 0, verified } = stats;
  const queuedCount = uploaded;
  const completionPercentage = total > 0 ? Math.round((verified / total) * 100) : 0;
  const isReviewerMode = pretitle.toLowerCase().includes('compliance') || title.toLowerCase().includes('reviewer');

  return (
    <section className="dashboard-hero" aria-label="Portal Statistics Overview">
      <div className="dashboard-hero-content">
        {/* Welcome & KYC Progress Row */}
        <div className="hero-header">
          <div className="hero-titles">
            <span className="hero-pretitle">{pretitle}</span>
            <h1 className="hero-title">
              {isReviewerMode ? 'Compliance Verification Desk' : 'Welcome back, David Jenkins'}
            </h1>
            <p className="hero-subtitle">{subtitle}</p>
          </div>

          <div
            className="verification-progress-card"
            aria-label={`KYC Compliance: ${completionPercentage}%`}
          >
            <div className="progress-label-row">
              <span className="progress-title">
                <FiAward aria-hidden="true" />
                <span>{isReviewerMode ? 'Verification Progress' : 'KYC Verification Progress'}</span>
              </span>
              <span className="progress-percentage-value">{completionPercentage}%</span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={completionPercentage}
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <div
                className="progress-indicator"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
            <div className="progress-caption">
              <span>{verified} of {total} documents certified</span>
              <span className={`progress-status-chip ${completionPercentage === 100 ? 'complete' : ''}`}>
                {completionPercentage === 100 ? 'Fully Certified' : 'In Progress'}
              </span>
            </div>
          </div>
        </div>

        {/* 4 Compact Overview KPI Cards */}
        <div className="summary-cards-grid">
          <div className="summary-card card-total">
            <div className="summary-icon-wrapper" aria-hidden="true">
              <FiFileText />
            </div>
            <div className="summary-card-text">
              <span className="summary-label">Total Portfolio Documents</span>
              <div className="summary-value-row">
                <span className="summary-count">{total}</span>
                <span className="summary-hint">Mandatory KYC checklist</span>
              </div>
            </div>
          </div>

          <div className="summary-card card-pending">
            <div className="summary-icon-wrapper" aria-hidden="true">
              <FiClock />
            </div>
            <div className="summary-card-text">
              <span className="summary-label">Pending Submission</span>
              <div className="summary-value-row">
                <span className="summary-count">{pending}</span>
                <span className="summary-hint">Awaiting upload</span>
              </div>
            </div>
          </div>

          <div className="summary-card card-uploaded">
            <div className="summary-icon-wrapper" aria-hidden="true">
              <FiUploadCloud />
            </div>
            <div className="summary-card-text">
              <span className="summary-label">Uploaded / Queued</span>
              <div className="summary-value-row">
                <span className="summary-count">{queuedCount}</span>
                <span className="summary-hint">
                  {underReview > 0 ? `${underReview} in active review` : 'Ready for review'}
                </span>
              </div>
            </div>
          </div>

          <div className="summary-card card-verified">
            <div className="summary-icon-wrapper" aria-hidden="true">
              <FiCheckCircle />
            </div>
            <div className="summary-card-text">
              <span className="summary-label">Verified &amp; Certified</span>
              <div className="summary-value-row">
                <span className="summary-count">{verified}</span>
                <span className="summary-hint">Compliance approved</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Dashboard;
