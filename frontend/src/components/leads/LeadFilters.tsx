import React from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { LeadFilters, LeadStatus, LeadSource } from '../../types';

interface LeadFiltersBarProps {
  filters: LeadFilters;
  search: string;
  onSearchChange: (value: string) => void;
  onFilterChange: (key: keyof LeadFilters, value: string) => void;
  onReset: () => void;
}

const LeadFiltersBar: React.FC<LeadFiltersBarProps> = ({
  filters,
  search,
  onSearchChange,
  onFilterChange,
  onReset,
}) => {
  const hasActiveFilters = filters.status || filters.source || search || filters.sortBy === 'oldest';

  return (
    <div className="card p-4 space-y-3">
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="input pl-9"
          />
          {search && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Status Filter */}
        <select
          value={filters.status || ''}
          onChange={(e) => onFilterChange('status', e.target.value)}
          className="input sm:w-40"
        >
          <option value="">All Status</option>
          {(['New', 'Contacted', 'Qualified', 'Lost'] as LeadStatus[]).map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        {/* Source Filter */}
        <select
          value={filters.source || ''}
          onChange={(e) => onFilterChange('source', e.target.value)}
          className="input sm:w-40"
        >
          <option value="">All Sources</option>
          {(['Website', 'Instagram', 'Referral'] as LeadSource[]).map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        {/* Sort */}
        <select
          value={filters.sortBy || 'latest'}
          onChange={(e) => onFilterChange('sortBy', e.target.value)}
          className="input sm:w-36"
        >
          <option value="latest">Latest First</option>
          <option value="oldest">Oldest First</option>
        </select>
      </div>

      {hasActiveFilters && (
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-3.5 h-3.5 text-gray-400" />
          <span className="text-xs text-gray-500">Filters active</span>
          <button
            onClick={onReset}
            className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
          >
            <X className="w-3 h-3" />
            Clear all
          </button>
        </div>
      )}
    </div>
  );
};

export default LeadFiltersBar;
