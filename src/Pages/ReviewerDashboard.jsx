/**
 * NEEL DARJI – Investor Portal
 * File: src/Pages/ReviewerDashboard.jsx
 * 
 * Reviewer / Compliance Workspace for inspecting, approving, rejecting,
 * and requesting replacement investor documents.
 */

import React, { useState, useMemo } from 'react';
import {
  FiDownload,
  FiX,
  FiCheckCircle,
  FiAlertCircle,
  FiInfo,
  FiAlertTriangle,
  FiUser
} from 'react-icons/fi';
import Dashboard from '../Components/Dashboard.jsx';
import DocumentChecklist from '../Components/DocumentChecklist.jsx';
import FilterPanel from '../Components/FilterPanel.jsx';
import ReviewPanel from '../Components/ReviewPanel.jsx';
import StatusBadge from '../Components/StatusBadge.jsx';
import {
  filterDocuments,
  formatDate,
  groupDocumentsByCategory
} from '../Utils/documentHelpers.js';
import { formatFileSize, isPdfFile } from '../Utils/fileValidation.js';
import '../Styles/Pages/reviewerDashboard.css';

const ReviewerDashboard = ({
  documents,
  stats,
  actionNotification,
  onClearNotification,
  onStartReview,
  onVerifyDocument,
  onRejectDocument
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [inspectDoc, setInspectDoc] = useState(null);
  const [reviewModalState, setReviewModalState] = useState({ doc: null, actionType: 'rejection' });

  const filteredDocs = useMemo(() => {
    return filterDocuments(documents, {
      searchTerm,
      category: categoryFilter,
      status: statusFilter
    });
  }, [documents, searchTerm, categoryFilter, statusFilter]);

  const categorySummary = useMemo(() => {
    const grouped = groupDocumentsByCategory(filteredDocs);
    return ['Identity', 'Financial', 'Immigration']
      .filter((cat) => grouped[cat])
      .map((cat) => `${cat}: ${grouped[cat].length}`)
      .join(' · ');
  }, [filteredDocs]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setCategoryFilter('All');
    setStatusFilter('All');
  };

  const handleOpenRejectModal = (doc) => {
    setReviewModalState({ doc, actionType: 'rejection' });
  };

  const handleOpenReplacementModal = (doc) => {
    setReviewModalState({ doc, actionType: 'replacement' });
  };

  const handleConfirmFeedback = (docId, reason, options) => {
    const success = onRejectDocument(docId, reason, options);
    if (success !== false) {
      setReviewModalState({ doc: null, actionType: 'rejection' });
    }
  };

  const queueCount = (stats.uploaded || 0) + (stats.underReview || 0);

  return (
    <div className="reviewer-dashboard-page">
      <Dashboard
        pretitle="Compliance Review Desk"
        title="Reviewer Document Verification"
        subtitle="Review submitted investor records, approve compliant documents, reject invalid files, or request replacements."
        stats={stats}
      />

      <main className="dashboard-main-container">
        {actionNotification && (
          <div
            className={`action-notification-banner ${actionNotification.type}`}
            role="alert"
          >
            <div className="notification-content">
              {actionNotification.type === 'success' && <FiCheckCircle aria-hidden="true" />}
              {actionNotification.type === 'error' && <FiAlertTriangle aria-hidden="true" />}
              {actionNotification.type === 'warning' && <FiAlertCircle aria-hidden="true" />}
              {actionNotification.type === 'info' && <FiInfo aria-hidden="true" />}
              <span>{actionNotification.message}</span>
            </div>
            <button
              type="button"
              className="notification-close-btn"
              onClick={onClearNotification}
              aria-label="Dismiss notification"
            >
              <FiX />
            </button>
          </div>
        )}

        {/* Compact Investor Submission Info & Quick Queue Strip */}
        <section className="reviewer-submission-bar" aria-label="Investor Submission Summary">
          <div className="submission-investor-meta">
            <div className="submission-avatar" aria-hidden="true">
              <FiUser />
            </div>
            <div>
              <div className="submission-investor-name">David Jenkins</div>
              <div className="submission-investor-sub">
                Account #DJ-7729-LP • Series A Fund • {queueCount} awaiting review
              </div>
            </div>
          </div>

          <div className="submission-quick-filters">
            <button
              type="button"
              className={`queue-filter-chip ${statusFilter === 'Uploaded' ? 'active blue' : ''}`}
              onClick={() => setStatusFilter(statusFilter === 'Uploaded' ? 'All' : 'Uploaded')}
            >
              Uploaded ({stats.uploaded})
            </button>
            <button
              type="button"
              className={`queue-filter-chip ${statusFilter === 'Under Review' ? 'active purple' : ''}`}
              onClick={() => setStatusFilter(statusFilter === 'Under Review' ? 'All' : 'Under Review')}
            >
              Under Review ({stats.underReview})
            </button>
            <button
              type="button"
              className={`queue-filter-chip ${statusFilter === 'Pending' ? 'active amber' : ''}`}
              onClick={() => setStatusFilter(statusFilter === 'Pending' ? 'All' : 'Pending')}
            >
              Pending ({stats.pending})
            </button>
          </div>
        </section>

        {/* Unified Document Management Toolbar */}
        <FilterPanel
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search submissions by name or filename..."
          categoryFilter={categoryFilter}
          onCategoryChange={setCategoryFilter}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          onResetFilters={handleResetFilters}
          totalMatching={filteredDocs.length}
          totalDocuments={documents.length}
          categorySummary={categorySummary}
        />

        {/* Collapsible Categories & Compact Reviewer Rows */}
        <DocumentChecklist
          documents={filteredDocs}
          mode="reviewer"
          onStartReview={onStartReview}
          onVerify={onVerifyDocument}
          onRequestReject={handleOpenRejectModal}
          onRequestReplacement={handleOpenReplacementModal}
          onPreview={(doc) => setInspectDoc(doc)}
          onResetFilters={handleResetFilters}
        />
      </main>

      {/* Reject / Request Replacement Modal */}
      <ReviewPanel
        isOpen={Boolean(reviewModalState.doc)}
        document={reviewModalState.doc}
        actionType={reviewModalState.actionType}
        onConfirmReject={handleConfirmFeedback}
        onClose={() => setReviewModalState({ doc: null, actionType: 'rejection' })}
      />

      {/* Document Preview Modal */}
      {inspectDoc && (
        <div
          className="preview-modal-backdrop"
          onClick={() => setInspectDoc(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="reviewer-preview-title"
        >
          <div
            className="preview-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="preview-modal-header">
              <div className="preview-title-group">
                <h3 id="reviewer-preview-title" className="preview-modal-title">
                  {inspectDoc.title}
                </h3>
                <span className="preview-modal-subtitle">
                  {inspectDoc.category} • {inspectDoc.fileName || 'N/A'} ({formatFileSize(inspectDoc.fileSize)})
                </span>
              </div>

              <div className="preview-header-actions">
                <StatusBadge status={inspectDoc.status} size="sm" />
                {inspectDoc.previewUrl && (
                  <a
                    href={inspectDoc.previewUrl}
                    download={inspectDoc.fileName || `${inspectDoc.title}.pdf`}
                    className="preview-btn-action"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <FiDownload aria-hidden="true" />
                    <span>Download</span>
                  </a>
                )}
                <button
                  type="button"
                  className="preview-btn-action"
                  onClick={() => setInspectDoc(null)}
                  aria-label="Close preview"
                >
                  <FiX />
                  <span>Close</span>
                </button>
              </div>
            </div>

            <div className="preview-modal-body">
              {inspectDoc.previewUrl ? (
                isPdfFile(inspectDoc.fileType, inspectDoc.fileName) ? (
                  <iframe
                    src={inspectDoc.previewUrl}
                    title={`Preview of ${inspectDoc.title}`}
                    className="preview-pdf-frame"
                  />
                ) : (
                  <img
                    src={inspectDoc.previewUrl}
                    alt={`Preview of ${inspectDoc.title}`}
                    className="preview-image"
                  />
                )
              ) : (
                <div style={{ textAlign: 'center', color: '#68778A' }}>
                  <p>No document has been submitted yet.</p>
                </div>
              )}
            </div>

            <div className="preview-modal-footer">
              <span>Submitted: {formatDate(inspectDoc.selectedAt)}</span>
              <span>NEEL DARJI Compliance Review Desk</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewerDashboard;
