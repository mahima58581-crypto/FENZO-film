import React from 'react';
import {
  SearchPage,
  SearchPageProps,
} from '../features/search/pages/SearchPage';

export type SearchScreenProps = SearchPageProps;

export const SearchScreen: React.FC<SearchScreenProps> = (props) => {
  return <SearchPage {...props} />;
};
