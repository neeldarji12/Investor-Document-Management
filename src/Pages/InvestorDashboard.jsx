/**
 * NEEL DARJI – Investor Portal
 * File: src/Pages/InvestorDashboard.jsx
 * 
 * Investor Workspace – Documents & KYC Management
 */

import React, { useState, useMemo } from 'react';
import {
  FiX,
  FiDownload,
  FiCheckCircle,
  FiAlertCircle,
  FiInfo,
  FiAlertTriangle
} from 'react-icons/fi';
import Dashboard from '../Components/Dashboard.jsx';
import DocumentChecklist from '../Components/DocumentChecklist.jsx';
import FilterPanel from '../Components/FilterPanel.jsx';
import ConfirmModal from '../Components/ConfirmModal.jsx';
import StatusBadge from '../Components/StatusBadge.jsx';
import {
  filterDocuments,
  formatDate,
  groupDocumentsByCategory
} from '../Utils/documentHelpers.js';
import { formatFileSize, isPdfFile } from '../Utils/fileValidation.js';
import '../Styles/Pages/investorDashboard.css';

const InvestorDashboard = ({
  documents,
  stats,
  actionNotification,
  onClearNotification,
  onUploadDocument,
  onReplaceDocument,
  onRemoveDocument
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [docToRemove, setDocToRemove] = useState(null);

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

  const handleRequestRemove = (doc) => {
    setDocToRemove(doc);
  };

  const handleConfirmRemove = () => {
    if (docToRemove) {
      onRemoveDocument(docToRemove.id);
      setDocToRemove(null);
    }
  };

  return (
    <div className="investor-dashboard-page">
      <Dashboard
        pretitle="Investor Self-Service Portal"
        title="Welcome back, David Jenkins"
        subtitle="Upload, verify, and maintain all mandatory identification, financial, and immigration records required for KYC approval."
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

        {/* Unified Document Management Toolbar */}
        <FilterPanel
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search by document name or filename..."
          categoryFilter={categoryFilter}
          onCategoryChange={setCategoryFilter}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          onResetFilters={handleResetFilters}
          totalMatching={filteredDocs.length}
          totalDocuments={documents.length}
          categorySummary={categorySummary}
        />

        {/* Collapsible Categories & Compact Document Rows */}
        <DocumentChecklist
          documents={filteredDocs}
          mode="investor"
          onUpload={onUploadDocument}
          onReplace={onReplaceDocument}
          onRequestRemove={handleRequestRemove}
          onPreview={(doc) => setPreviewDoc(doc)}
          onResetFilters={handleResetFilters}
        />
      </main>

      {/* Removal Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(docToRemove)}
        title="Remove Uploaded Document"
        message={
          docToRemove ? (
            <div>
              <p>
                Are you sure you want to remove <strong>"{docToRemove.title}"</strong> ({docToRemove.fileName})?
              </p>
              <p style={{ marginTop: '0.5rem', color: '#DC5656', fontSize: '0.82rem' }}>
                This file will be cleared and the document status will revert to <strong>Pending</strong>.
              </p>
            </div>
          ) : ''
        }
        confirmText="Remove Document"
        cancelText="Keep Document"
        type="danger"
        onConfirm={handleConfirmRemove}
        onCancel={() => setDocToRemove(null)}
      />

      {/* Document Preview Modal */}
      {previewDoc && (
        <div
          className="preview-modal-backdrop"
          onClick={() => setPreviewDoc(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-modal-title"
        >
          <div
            className="preview-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="preview-modal-header">
              <div className="preview-title-group">
                <h3 id="preview-modal-title" className="preview-modal-title">
                  {previewDoc.title}
                </h3>
                <span className="preview-modal-subtitle">
                  {previewDoc.category} • {previewDoc.fileName || 'Document File'} ({formatFileSize(previewDoc.fileSize)})
                </span>
              </div>

              <div className="preview-header-actions">
                <StatusBadge status={previewDoc.status} size="sm" />
                {previewDoc.previewUrl && (
                  <a
                    href={previewDoc.previewUrl}
                    download={previewDoc.fileName || `${previewDoc.title}.pdf`}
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
                  onClick={() => setPreviewDoc(null)}
                  aria-label="Close preview"
                >
                  <FiX />
                  <span>Close</span>
                </button>
              </div>
            </div>

            <div className="preview-modal-body">
              {previewDoc.previewUrl ? (
                isPdfFile(previewDoc.fileType, previewDoc.fileName) ? (
                  <iframe
                    src={previewDoc.previewUrl}
                    title={`Preview of ${previewDoc.title}`}
                    className="preview-pdf-frame"
                  />
                ) : (
                  <img
                    src={previewDoc.previewUrl}
                    alt={`Preview of ${previewDoc.title}`}
                    className="preview-image"
                  />
                )
              ) : (
                <div style={{ textAlign: 'center', color: '#68778A' }}>
                  <p>No preview is available for this document.</p>
                </div>
              )}
            </div>

            <div className="preview-modal-footer">
              <span>Uploaded: {formatDate(previewDoc.selectedAt)}</span>
              <span>NEEL DARJI Investor Portal</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvestorDashboard;
