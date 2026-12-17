import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  /** What to show instead of a section that failed to display. Defaults to nothing. */
  fallback?: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Safety net: if one section of the page fails to display (for example because of
 * unexpected content), only that section disappears instead of the whole site going blank.
 */
export default class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  // Declared here because this project doesn't install @types/react.
  declare props: Readonly<ErrorBoundaryProps>;
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('A page section failed to display:', error instanceof Error ? error.message : error);
  }

  render() {
    if (this.state.hasError) return this.props.fallback ?? null;
    return this.props.children;
  }
}
