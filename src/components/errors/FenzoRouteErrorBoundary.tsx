import React from 'react';
import { Language } from '../../types/streaming';
import {
  classifyErrorKind,
  extractErrorStatusCode,
} from '../../utils/serverError';
import { FenzoServerErrorPage } from './FenzoServerError';
import { FenzoInvalidContentPage } from './FenzoContentNotFound';
import { FenzoOfflineError } from './FenzoOfflineError';

interface FenzoRouteErrorBoundaryProps {
  language: Language;
  routeKey: string;
  onBackToHome: () => void;
  onOpenSearch?: () => void;
  children: React.ReactNode;
}

interface FenzoRouteErrorBoundaryState {
  hasError: boolean;
  error: unknown;
}

export class FenzoRouteErrorBoundary extends React.Component<
  FenzoRouteErrorBoundaryProps,
  FenzoRouteErrorBoundaryState
> {
  state: FenzoRouteErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  static getDerivedStateFromError(error: unknown): FenzoRouteErrorBoundaryState {
    return {
      hasError: true,
      error,
    };
  }

  componentDidUpdate(prevProps: FenzoRouteErrorBoundaryProps) {
    if (prevProps.routeKey !== this.props.routeKey && this.state.hasError) {
      this.setState({ hasError: false, error: null });
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  handleBackToHome = () => {
    this.setState({ hasError: false, error: null });
    this.props.onBackToHome();
  };

  handleOpenSearch = () => {
    if (!this.props.onOpenSearch) return;
    this.setState({ hasError: false, error: null });
    this.props.onOpenSearch();
  };

  render() {
    if (this.state.hasError) {
      const err = this.state.error;
      const statusCode = extractErrorStatusCode(err);
      const kind = classifyErrorKind(err, statusCode);

      if (kind === 'offline') {
        return (
          <FenzoOfflineError
            language={this.props.language}
            variant="page"
            fullHeight
            onReconnect={this.handleRetry}
            onBackToHome={this.handleBackToHome}
          />
        );
      }

      if (kind === 'not_found') {
        return (
          <FenzoInvalidContentPage
            language={this.props.language}
            onBackToSearch={this.props.onOpenSearch ? this.handleOpenSearch : undefined}
            onBackToHome={this.handleBackToHome}
          />
        );
      }

      return (
        <FenzoServerErrorPage
          language={this.props.language}
          error={err}
          statusCode={statusCode}
          onRetry={this.handleRetry}
          onBackToHome={this.handleBackToHome}
        />
      );
    }

    return this.props.children;
  }
}
