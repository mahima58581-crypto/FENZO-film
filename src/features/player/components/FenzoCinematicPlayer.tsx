import React from 'react';
import { FenzoPlayer, FenzoPlayerProps } from './FenzoPlayer';

export const FenzoCinematicPlayer: React.FC<FenzoPlayerProps> = (props) => {
  return <FenzoPlayer {...props} />;
};
