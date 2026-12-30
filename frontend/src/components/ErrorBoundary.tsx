// React Error Boundary protecting routes, Leaflet map, and Recharts visualizations.
import React from 'react';
import { Icon } from '@iconify/react';
import { InkFrame } from './InkFrame';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, errorMessage: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error.message || 'Unexpected rendering error' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('ErrorBoundary caught error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="relative isolate ll-paper p-6 my-4 flex flex-col items-center text-center gap-3">
          <InkFrame seed={860} strokeWidth={1.7} doublePass className="text-[var(--ll-red)]" />
          <Icon icon="lucide:shield-x" className="w-7 h-7 text-[var(--ll-red)]" />
          <h2 className="font-hand text-xl font-bold text-[var(--ll-ink)]">
            {this.props.fallbackTitle ?? 'Something went wrong'}
          </h2>
          <p className="text-xs text-[var(--ll-ink-muted)] max-w-md">{this.state.errorMessage}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, errorMessage: '' })}
            className="relative isolate px-3.5 py-1.5 bg-[var(--ll-hi)] text-[var(--ll-ink)] text-xs font-bold ll-btn"
          >
            <InkFrame seed={861} strokeWidth={1.3} className="text-[var(--ll-ink)]" />
            Try Again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
