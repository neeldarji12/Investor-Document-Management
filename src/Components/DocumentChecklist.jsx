/**
 * NEEL DARJI – Investor Portal
 * File: src/Components/DocumentChecklist.jsx
 * 
 * Collapsible, compact category sections (Identity, Financial, Immigration)
 * rendering horizontal document rows with contextual actions.
 */

import React, { useState } from 'react';
import {
  FiCreditCard,
  FiDollarSign,
  FiGlobe,
  FiFolder,
  FiInbox,
  FiChevronDown
} from 'react-icons/fi';
import DocumentCard from './DocumentCard.jsx';
import { groupDocumentsByCategory } from '../Utils/documentHelpers.js';
import '../Styles/Components/documentChecklist.css';

const getCategoryIcon = (category) => {
  switch (category) {
    case 'Identity':
      return <FiCreditCard aria-hidden="true" />;
    case 'Financial':
      return <FiDollarSign aria-hidden="true" />;
    case 'Immigration':
      return <FiGlobe aria-hidden="true" />;
    default:
      return <FiFolder aria-hidden="true" />;
  }
};

const DocumentChecklist = ({
  documents = [],
  mode = 'investor',
  onUpload,
  onReplace,
  onRequestRemove,
  onPreview,
  onStartReview,
  onVerify,
  onRequestReject,
  onRequestReplacement,
  onResetFilters
}) => {
  const [collapsedCategories, setCollapsedCategories] = useState({});

  const toggleCategory = (category) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  if (documents.length === 0) {
    return (
      <div className="empty-results-box" role="region" aria-label="No documents found">
        <FiInbox className="empty-icon" aria-hidden="true" />
        <h3 className="empty-title">No documents match your filters</h3>
        <p className="empty-description">
          Try adjusting or clearing your search term, category, or status filter to see more records.
        </p>
        {onResetFilters && (
          <button
            type="button"
            className="empty-reset-btn"
            onClick={onResetFilters}
          >
            Clear All Filters
          </button>
        )}
      </div>
    );
  }

  const grouped = groupDocumentsByCategory(documents);
  const categoryOrder = ['Identity', 'Financial', 'Immigration'];
  const categoriesPresent = [
    ...categoryOrder.filter((cat) => grouped[cat]),
    ...Object.keys(grouped).filter((cat) => !categoryOrder.includes(cat))
  ];

  return (
    <div className={`checklist-container ${mode === 'reviewer' ? 'reviewer-checklist-view' : 'investor-checklist-view'}`}>
      {categoriesPresent.map((category) => {
        const categoryDocs = grouped[category];
        const verifiedCount = categoryDocs.filter((d) => d.status === 'Verified').length;
        const isCollapsed = Boolean(collapsedCategories[category]);

        return (
          <section
            key={category}
            id={`cat-${category.toLowerCase()}`}
            className={`category-group ${isCollapsed ? 'is-collapsed' : ''}`}
            aria-labelledby={`cat-heading-${category.toLowerCase()}`}
          >
            {/* Compact Collapsible Category Header */}
            <button
              type="button"
              className="category-header-banner"
              onClick={() => toggleCategory(category)}
              aria-expanded={!isCollapsed}
              aria-controls={`cat-body-${category.toLowerCase()}`}
            >
              <div className="category-title-left">
                <div className="category-icon-pill" aria-hidden="true">
                  {getCategoryIcon(category)}
                </div>
                <h2 id={`cat-heading-${category.toLowerCase()}`} className="category-heading">
                  {category} Documents
                </h2>
                <span className="category-total-chip">
                  {categoryDocs.length} {categoryDocs.length === 1 ? 'document' : 'documents'}
                </span>
              </div>

              <div className="category-header-right">
                <span className={`category-count-badge ${verifiedCount === categoryDocs.length ? 'all-verified' : ''}`}>
                  {verifiedCount}/{categoryDocs.length} Verified
                </span>
                <FiChevronDown
                  className={`category-chevron ${isCollapsed ? 'rotated' : ''}`}
                  aria-hidden="true"
                />
              </div>
            </button>

            {/* Compact Document Rows List */}
            {!isCollapsed && (
              <div id={`cat-body-${category.toLowerCase()}`} className="category-rows-list">
                {categoryDocs.map((doc) => (
                  <DocumentCard
                    key={doc.id}
                    document={doc}
                    mode={mode}
                    onUpload={onUpload}
                    onReplace={onReplace}
                    onRequestRemove={onRequestRemove}
                    onPreview={onPreview}
                    onStartReview={onStartReview}
                    onVerify={onVerify}
                    onRequestReject={onRequestReject}
                    onRequestReplacement={onRequestReplacement}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};

export default DocumentChecklist;
