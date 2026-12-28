/**
 * NEEL DARJI – Investor Portal
 * File: src/Components/FilterPanel.jsx
 * 
 * Unified Document Management Toolbar:
 * - Left: Search input
 * - Center: Category filter tabs (All Categories, Identity, Financial, Immigration)
 * - Right: Status dropdown
 * - Below: Compact displayed count, category summary, and conditional Clear Filters action
 */

import React from 'react';
import { FiRotateCcw } from 'react-icons/fi';
import SearchBar from './SearchBar.jsx';
import { DOCUMENT_CATEGORIES, DOCUMENT_STATUSES } from '../Utils/documentHelpers.js';
import '../Styles/Components/filterPanel.css';

const FilterPanel = ({
  searchTerm = '',
  onSearchChange,
  searchPlaceholder = 'Search by document name or filename...',
  categoryFilter,
  onCategoryChange,
  statusFilter,
  onStatusChange,
  onResetFilters,
  totalMatching,
  totalDocuments,
  categorySummary = ''
}) => {
  const isFiltered =
    searchTerm.trim() !== '' || categoryFilter !== 'All' || statusFilter !== 'All';

  return (
    <div className="document-toolbar-wrap" aria-label="Document Controls and Filters">
      <div className="filter-panel">
        {/* Left: Search */}
        {onSearchChange && (
          <div className="toolbar-search-slot">
            <SearchBar
              searchTerm={searchTerm}
              onSearchChange={onSearchChange}
              placeholder={searchPlaceholder}
            />
          </div>
        )}

        {/* Center: Category Tabs */}
        <div className="toolbar-categories-slot" role="group" aria-label="Category filters">
          <div className="filter-chips">
            <button
              type="button"
              className={`filter-chip ${categoryFilter === 'All' ? 'active' : ''}`}
              onClick={() => onCategoryChange('All')}
            >
              All Categories
            </button>
            {DOCUMENT_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-chip ${categoryFilter === cat ? 'active' : ''}`}
                onClick={() => onCategoryChange(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Status Select */}
        <div className="toolbar-status-slot">
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
            aria-label="Filter documents by status"
          >
            <option value="All">All Statuses</option>
            {DOCUMENT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Compact Meta Summary Below Toolbar */}
      <div className="filter-meta-row">
        <div className="filter-meta-left">
          <span>
            Showing <strong>{totalMatching}</strong> of <strong>{totalDocuments}</strong> documents
          </span>
          {categorySummary && (
            <>
              <span className="meta-separator" aria-hidden="true">•</span>
              <span className="meta-category-summary">{categorySummary}</span>
            </>
          )}
        </div>

        {isFiltered && (
          <div className="filter-meta-right">
            {categoryFilter !== 'All' && (
              <span className="active-pill">{categoryFilter}</span>
            )}
            {statusFilter !== 'All' && (
              <span className="active-pill">{statusFilter}</span>
            )}
            {onResetFilters && (
              <button
                type="button"
                className="btn-reset-filters"
                onClick={onResetFilters}
                title="Clear all active filters"
              >
                <FiRotateCcw aria-hidden="true" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FilterPanel;
