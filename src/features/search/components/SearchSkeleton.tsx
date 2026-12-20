import React from 'react';
import { DiscoveryLayoutMode } from '../models/searchModel';
import { SearchSkeleton as BaseSearchSkeleton } from '../../../components/Skeleton';

interface SearchSkeletonProps {
  layoutMode: DiscoveryLayoutMode;
  count?: number;
  includeHeader?: boolean;
  showPagination?: boolean;
  statusLabel?: string;
}

export const SearchSkeleton: React.FC<SearchSkeletonProps> = ({
  layoutMode,
  count = 5,
  includeHeader = false,
  showPagination = true,
  statusLabel,
}) => (
  <BaseSearchSkeleton
    layoutMode={layoutMode}
    count={count}
    includeHeader={includeHeader}
    showPagination={showPagination}
    statusLabel={statusLabel}
  />
);
