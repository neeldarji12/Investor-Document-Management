/**
 * NEEL DARJI – Investor Portal
 * File: src/Components/ReviewPanel.jsx
 * 
 * Reviewer feedback modal supporting both Rejection and Replacement Request workflows.
 */

import React, { useState } from 'react';
import { FiX, FiAlertOctagon, FiRefreshCw } from 'react-icons/fi';
import '../Styles/Components/reviewPanel.css';

const REASON_TEMPLATES = [
  'Blurred scan: Document numbers or biographical details are illegible.',
  'Expired document: Identification validity period has expired.',
  'Missing pages: Back page / reverse side of document is missing.',
  'Name mismatch: Document name does not match the registered investor KYC name.',
  'Incomplete statement: Needs consecutive 6-month statement with official bank seal.'
];

const ReviewPanel = ({
  isOpen,
  document,
  actionType = 'rejection', // 'rejection' | 'replacement'
  onConfirmReject,
  onClose
}) => {
  const [reasonText, setReasonText] = useState('');
  const [errorNotice, setErrorNotice] = useState('');

  if (!isOpen || !document) return null;

  const isReplacementRequest = actionType === 'replacement';

  const handleApplyTemplate = (template) => {
    setReasonText(template);
    setErrorNotice('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reasonText.trim()) {
      setErrorNotice('Please provide clear instructions so the investor knows what to update.');
      return;
    }
    onConfirmReject(document.id, reasonText.trim(), { isReplacementRequest });
    setReasonText('');
    setErrorNotice('');
  };

  const handleClose = () => {
    setReasonText('');
    setErrorNotice('');
    onClose();
  };

  return (
    <div className="review-panel-modal" role="dialog" aria-modal="true" aria-labelledby="reject-dialog-title">
      <div className="review-panel-card">
        <div className="review-panel-header">
          <div className="review-header-title">
            {isReplacementRequest ? (
              <FiRefreshCw style={{ color: '#C47F17' }} aria-hidden="true" />
            ) : (
              <FiAlertOctagon className="icon-danger" aria-hidden="true" />
            )}
            <h3 id="reject-dialog-title">
              {isReplacementRequest ? 'Request Replacement Document' : 'Reject Document Submission'}
            </h3>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={handleClose}
            aria-label="Close dialog"
          >
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="review-panel-body">
            <div className="doc-summary-badge">
              <div>
                <div className="doc-summary-name">{document.title}</div>
                <div className="doc-summary-cat">{document.category} • File: {document.fileName || 'N/A'}</div>
              </div>
            </div>

            <div>
              <div className="reason-templates-title">Quick Feedback Templates:</div>
              <div className="template-chips-grid">
                {REASON_TEMPLATES.map((tmpl, index) => (
                  <button
                    key={index}
                    type="button"
                    className="template-chip-btn"
                    onClick={() => handleApplyTemplate(tmpl)}
                  >
                    {tmpl.split(':')[0]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="rejection-textarea" className="reason-textarea-label">
                <span>
                  {isReplacementRequest ? 'Replacement Instructions (Mandatory):' : 'Detailed Rejection Reason (Mandatory):'}
                </span>
                <span style={{ fontSize: '0.75rem', color: '#68778A' }}>
                  {reasonText.length} chars
                </span>
              </label>
              <textarea
                id="rejection-textarea"
                className="reason-textarea"
                value={reasonText}
                onChange={(e) => {
                  setReasonText(e.target.value);
                  if (errorNotice) setErrorNotice('');
                }}
                placeholder={
                  isReplacementRequest
                    ? 'Specify which updated or clearer document the investor should upload...'
                    : 'Explain clearly why this document was rejected and what corrections are needed...'
                }
                rows={4}
                required
              />
              {errorNotice && (
                <p style={{ color: '#DC5656', fontSize: '0.8rem', marginTop: '0.35rem' }}>
                  {errorNotice}
                </p>
              )}
            </div>
          </div>

          <div className="review-panel-footer">
            <button
              type="button"
              className="modal-btn modal-btn-cancel"
              onClick={handleClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-reject-confirm"
              disabled={!reasonText.trim()}
            >
              {isReplacementRequest ? 'Send Replacement Request' : 'Confirm Rejection'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReviewPanel;
