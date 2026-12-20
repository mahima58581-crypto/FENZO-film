import React from 'react';
import { DiscoveryLayoutMode } from '../../features/search/models/searchModel';
import { SearchResultsSkeleton } from './SearchResultsSkeleton';

export interface SearchSkeletonProps {
  layoutMode?: DiscoveryLayoutMode;
  count?: number;
  includeHeader?: boolean;
  showFilters?: boolean;
  showPagination?: boolean;
  statusLabel?: string;
  className?: string;
}

/**
 * Unified Search Skeleton — posters, titles, filter strip, result count, and list/grid modes.
 */
export const SearchSkeleton: React.FC<SearchSkeletonProps> = React.memo(
  ({
    layoutMode = 'grid',
    count = 10,
    includeHeader = true,
    showFilters = false,
    showPagination = true,
    statusLabel = 'Loading search results',
    className = '',
  }) => (
    <SearchResultsSkeleton
      layoutMode={layoutMode}
      count={count}
      includeHeader={includeHeader || showFilters}
      showPagination={showPagination}
      statusLabel={statusLabel}
      className={className}
    />
  )
);

SearchSkeleton.displayName = 'SearchSkeleton';
