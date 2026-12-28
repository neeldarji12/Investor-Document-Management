/**
 * NEEL DARJI – Investor Portal
 * File: src/Components/DocumentCard.jsx
 * 
 * Compact Horizontal Document Row Component
 * - Left: File type icon, document name, Mandatory badge, category label
 * - Center: Uploaded filename, size, upload date, file format
 * - Right: Status badge & contextual actions only
 * - Below (when expanded): Inline Upload area, Rejection Panel, or Verification Details
 */

import React, { useState } from 'react';
import {
  FiFileText,
  FiImage,
  FiEye,
  FiUploadCloud,
  FiTrash2,
  FiRefreshCw,
  FiCheckCircle,
  FiXCircle,
  FiCalendar,
  FiAlertTriangle,
  FiClock,
  FiChevronDown,
  FiChevronUp,
  FiInfo
} from 'react-icons/fi';
import StatusBadge from './StatusBadge.jsx';
import UploadControl from './UploadControl.jsx';
import { formatFileSize, isPdfFile } from '../Utils/fileValidation.js';
import { formatDate } from '../Utils/documentHelpers.js';
import '../Styles/Components/documentCard.css';
import '../Styles/Components/RejectionPanel.css';

const getShortFormatLabel = (fileType, fileName) => {
  if (isPdfFile(fileType, fileName)) return 'PDF';
  const lower = (fileName || '').toLowerCase();
  if (lower.endsWith('.png') || (fileType || '').includes('png')) return 'PNG';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg') || (fileType || '').includes('jpeg')) return 'JPG';
  return 'FILE';
};

const DocumentCard = ({
  document,
  mode = 'investor',
  onUpload,
  onReplace,
  onRequestRemove,
  onPreview,
  onVerify,
  onRequestReject,
  onRequestReplacement
}) => {
  const [showUploadControl, setShowUploadControl] = useState(false);
  const [isReplacing, setIsReplacing] = useState(false);
  const [isRejectionExpanded, setIsRejectionExpanded] = useState(false);
  const [showVerificationDetails, setShowVerificationDetails] = useState(false);

  const {
    id,
    title,
    category,
    guidance,
    required,
    status,
    fileName,
    fileType,
    fileSize,
    selectedAt,
    verifiedAt,
    rejectedAt,
    rejectionReason,
    rejectionType
  } = document;

  const statusBorderClass = `status-border-${status.toLowerCase().replace(/\s+/g, '-')}`;
  const isPdf = fileName ? isPdfFile(fileType, fileName) : false;

  const handleUploadSubmit = (file) => {
    if (isReplacing) {
      onReplace(id, file);
    } else {
      onUpload(id, file);
    }
    setShowUploadControl(false);
    setIsReplacing(false);
    setIsRejectionExpanded(false);
  };

  const handleStartUpload = (replace = false) => {
    setIsReplacing(replace);
    setShowUploadControl(true);
  };

  const handleCancelUpload = () => {
    setShowUploadControl(false);
    setIsReplacing(false);
  };

  const rejectionSummaryText = rejectionReason
    ? rejectionReason.length > 90
      ? `${rejectionReason.slice(0, 90).trim()}…`
      : rejectionReason
    : '';

  return (
    <article
      className={`doc-row ${statusBorderClass} ${mode === 'reviewer' ? 'reviewer-row-mode' : 'investor-row-mode'}`}
      aria-labelledby={`doc-title-${id}`}
    >
      {/* Main 3-Zone Compact Row */}
      <div className="doc-row-main">
        {/* LEFT: File icon, Document name, Mandatory badge, Category label */}
        <div className="doc-row-left">
          <div className={`doc-file-icon ${fileName ? (isPdf ? 'is-pdf' : 'is-img') : 'is-empty'}`} aria-hidden="true">
            {fileName ? (isPdf ? <FiFileText /> : <FiImage />) : <FiFileText />}
          </div>
          <div className="doc-title-block">
            <div className="doc-title-line">
              <h3 id={`doc-title-${id}`} className="doc-title">{title}</h3>
              {required && <span className="tag-required">Mandatory</span>}
            </div>
            <div className="doc-category-line">
              <span className="tag-category">{category}</span>
              {!fileName && guidance && (
                <span className="doc-guidance-hint" title={guidance}>
                  {guidance}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* CENTER: Uploaded filename, file size, upload date, file format */}
        <div className="doc-row-center">
          {fileName ? (
            <div className="doc-file-meta">
              <span className="doc-file-name" title={fileName}>
                {fileName}
              </span>
              <div className="doc-file-submeta">
                <span className="file-format-tag">{getShortFormatLabel(fileType, fileName)}</span>
                <span className="meta-dot" aria-hidden="true">•</span>
                <span>{formatFileSize(fileSize)}</span>
                <span className="meta-dot" aria-hidden="true">•</span>
                <span className="doc-file-date">
                  <FiCalendar aria-hidden="true" />
                  <span>{formatDate(selectedAt)}</span>
                </span>
              </div>
            </div>
          ) : (
            <div className="doc-empty-file">
              <FiClock aria-hidden="true" />
              <span>No file uploaded yet</span>
            </div>
          )}
        </div>

        {/* RIGHT: Status Badge + Contextual Actions */}
        <div className="doc-row-right">
          <div className="doc-status-slot">
            <StatusBadge status={status} size="sm" />
          </div>

          <div className="doc-actions-slot">
            {mode === 'investor' ? (
              <>
                {status === 'Pending' && !showUploadControl && (
                  <button
                    type="button"
                    className="row-btn btn-primary"
                    onClick={() => handleStartUpload(false)}
                  >
                    <FiUploadCloud aria-hidden="true" />
                    <span>Upload Document</span>
                  </button>
                )}

                {status === 'Uploaded' && !showUploadControl && (
                  <>
                    <button
                      type="button"
                      className="row-btn btn-secondary"
                      onClick={() => onPreview(document)}
                      title="Preview document"
                    >
                      <FiEye aria-hidden="true" />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      className="row-btn btn-secondary"
                      onClick={() => handleStartUpload(true)}
                      title="Replace uploaded file"
                    >
                      <FiRefreshCw aria-hidden="true" />
                      <span>Replace</span>
                    </button>
                    <button
                      type="button"
                      className="row-btn btn-danger-outline"
                      onClick={() => onRequestRemove(document)}
                      title="Remove document"
                      aria-label={`Remove ${title}`}
                    >
                      <FiTrash2 aria-hidden="true" />
                      <span className="btn-label-desktop">Remove</span>
                    </button>
                  </>
                )}

                {status === 'Under Review' && (
                  <>
                    <button
                      type="button"
                      className="row-btn btn-secondary"
                      onClick={() => onPreview(document)}
                    >
                      <FiEye aria-hidden="true" />
                      <span>Preview</span>
                    </button>
                    <span className="row-status-note review">In Review</span>
                  </>
                )}

                {status === 'Verified' && (
                  <button
                    type="button"
                    className="row-btn btn-secondary"
                    onClick={() => onPreview(document)}
                  >
                    <FiEye aria-hidden="true" />
                    <span>Preview</span>
                  </button>
                )}

                {status === 'Rejected' && !showUploadControl && (
                  <>
                    <button
                      type="button"
                      className="row-btn btn-secondary"
                      onClick={() => onPreview(document)}
                    >
                      <FiEye aria-hidden="true" />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      className="row-btn btn-primary"
                      onClick={() => handleStartUpload(true)}
                    >
                      <FiRefreshCw aria-hidden="true" />
                      <span>Replace</span>
                    </button>
                    {rejectionReason && (
                      <button
                        type="button"
                        className="row-btn btn-danger-outline"
                        onClick={() => setIsRejectionExpanded((prev) => !prev)}
                      >
                        <FiAlertTriangle aria-hidden="true" />
                        <span>{isRejectionExpanded ? 'Hide Reason' : 'Reason'}</span>
                      </button>
                    )}
                  </>
                )}
              </>
            ) : (
              <>
                {status === 'Pending' && (
                  <span className="row-status-note pending">
                    <FiClock aria-hidden="true" />
                    <span>Awaiting Upload</span>
                  </span>
                )}

                {status === 'Uploaded' && (
                  <>
                    <button
                      type="button"
                      className="row-btn btn-secondary"
                      onClick={() => onPreview(document)}
                      title="Preview submission"
                    >
                      <FiEye aria-hidden="true" />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      className="row-btn btn-success"
                      onClick={() => onVerify(id)}
                      title="Approve and verify document"
                    >
                      <FiCheckCircle aria-hidden="true" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      className="row-btn btn-danger"
                      onClick={() => onRequestReject(document)}
                      title="Reject document"
                    >
                      <FiXCircle aria-hidden="true" />
                      <span>Reject</span>
                    </button>
                    {onRequestReplacement && (
                      <button
                        type="button"
                        className="row-btn btn-warning-outline"
                        onClick={() => onRequestReplacement(document)}
                        title="Request replacement document"
                      >
                        <FiRefreshCw aria-hidden="true" />
                        <span>Request Replacement</span>
                      </button>
                    )}
                  </>
                )}

                {status === 'Under Review' && (
                  <>
                    <button
                      type="button"
                      className="row-btn btn-secondary"
                      onClick={() => onPreview(document)}
                    >
                      <FiEye aria-hidden="true" />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      className="row-btn btn-success"
                      onClick={() => onVerify(id)}
                    >
                      <FiCheckCircle aria-hidden="true" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      className="row-btn btn-danger"
                      onClick={() => onRequestReject(document)}
                    >
                      <FiXCircle aria-hidden="true" />
                      <span>Reject</span>
                    </button>
                  </>
                )}

                {status === 'Verified' && (
                  <>
                    <button
                      type="button"
                      className="row-btn btn-secondary"
                      onClick={() => onPreview(document)}
                    >
                      <FiEye aria-hidden="true" />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      className="row-btn btn-secondary"
                      onClick={() => setShowVerificationDetails((prev) => !prev)}
                      aria-expanded={showVerificationDetails}
                    >
                      <FiInfo aria-hidden="true" />
                      <span>{showVerificationDetails ? 'Hide Details' : 'Details'}</span>
                    </button>
                  </>
                )}

                {status === 'Rejected' && (
                  <>
                    <button
                      type="button"
                      className="row-btn btn-secondary"
                      onClick={() => onPreview(document)}
                    >
                      <FiEye aria-hidden="true" />
                      <span>Preview</span>
                    </button>
                    {rejectionReason && (
                      <button
                        type="button"
                        className="row-btn btn-danger-outline"
                        onClick={() => setIsRejectionExpanded((prev) => !prev)}
                        aria-expanded={isRejectionExpanded}
                      >
                        <FiAlertTriangle aria-hidden="true" />
                        <span>{isRejectionExpanded ? 'Hide Reason' : 'Reason'}</span>
                      </button>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Inline Upload / Replace Area */}
      {showUploadControl && (
        <div className="doc-row-drawer">
          <UploadControl
            documentId={id}
            documentTitle={title}
            isReplacement={isReplacing}
            onFileSelected={handleUploadSubmit}
            onCancel={handleCancelUpload}
          />
        </div>
      )}

      {/* Compact Expandable Rejection Reason Panel */}
      {status === 'Rejected' && rejectionReason && (
        <div className="rejection-panel" role="alert">
          <div className="rejection-panel-summary">
            <div className="rejection-summary-left">
              <FiAlertTriangle className="rejection-icon" aria-hidden="true" />
              <div className="rejection-summary-text">
                <span className="rejection-title">
                  {rejectionType === 'replacement' ? 'Replacement Requested:' : 'Rejection Reason:'}
                </span>
                <span className="rejection-excerpt">{rejectionSummaryText}</span>
              </div>
            </div>
            <button
              type="button"
              className="rejection-toggle-btn"
              onClick={() => setIsRejectionExpanded((prev) => !prev)}
              aria-expanded={isRejectionExpanded}
            >
              <span>{isRejectionExpanded ? 'Hide Details' : 'View Details'}</span>
              {isRejectionExpanded ? <FiChevronUp aria-hidden="true" /> : <FiChevronDown aria-hidden="true" />}
            </button>
          </div>

          {isRejectionExpanded && (
            <div className="rejection-panel-details">
              <div className="rejection-detail-block">
                <span className="rejection-detail-label">Reviewer Comments</span>
                <p className="rejection-detail-value">{rejectionReason}</p>
              </div>
              <div className="rejection-detail-block">
                <span className="rejection-detail-label">Required Correction Instructions</span>
                <p className="rejection-detail-value">
                  {guidance} Ensure the uploaded file is clear, complete, in PDF, JPG, or PNG format, and under 5 MB.
                </p>
              </div>
              {rejectedAt && (
                <div className="rejection-detail-block">
                  <span className="rejection-detail-label">Reviewed On</span>
                  <p className="rejection-detail-value">{formatDate(rejectedAt)}</p>
                </div>
              )}
              {mode === 'investor' && !showUploadControl && (
                <div className="rejection-detail-actions">
                  <button
                    type="button"
                    className="row-btn btn-primary"
                    onClick={() => handleStartUpload(true)}
                  >
                    <FiRefreshCw aria-hidden="true" />
                    <span>Replace Document</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Expandable Verification Details (Reviewer Mode, Verified status) */}
      {mode === 'reviewer' && status === 'Verified' && showVerificationDetails && (
        <div className="verification-details-panel">
          <div className="verification-details-meta">
            <span className="verification-details-item">
              <FiCheckCircle aria-hidden="true" />
              <strong>Status:</strong> Verified &amp; Certified
            </span>
            <span className="verification-details-item">
              <FiCalendar aria-hidden="true" />
              <strong>Uploaded:</strong> {formatDate(selectedAt)}
            </span>
            {verifiedAt && (
              <span className="verification-details-item">
                <FiCalendar aria-hidden="true" />
                <strong>Approved:</strong> {formatDate(verifiedAt)}
              </span>
            )}
          </div>
          <span>{fileName} • {formatFileSize(fileSize)}</span>
        </div>
      )}
    </article>
  );
};

export default DocumentCard;
