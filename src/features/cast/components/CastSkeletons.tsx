import React from 'react';
import { CastSkeleton } from '../../../components/Skeleton';

export const CastExplorerSkeleton: React.FC = () => <CastSkeleton mode="explorer" count={5} />;

export const PersonProfileSkeleton: React.FC = () => <CastSkeleton mode="profile" count={5} />;
