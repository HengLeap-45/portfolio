import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application boundary caught error:', error, info);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    let friendly = this.state.message;
    try {
      const parsed = JSON.parse(this.state.message) as { error?: string; operationType?: string };
      if (parsed.error?.toLowerCase().includes('quota exceeded')) {
        friendly =
          'Daily database quota has been reached. Quota resets tomorrow at midnight Pacific time.';
      } else if (parsed.error?.toLowerCase().includes('permission')) {
        friendly = 'You do not have permission to perform this database action.';
      } else if (parsed.error) {
        friendly = parsed.error;
      }
    } catch {
      // Raw error message
    }

    return (
      <div className="grid min-h-screen place-items-center bg-[var(--bg)] p-6 text-[var(--ink)]">
        <div className="glass-surface w-full max-w-md rounded-3xl p-8 text-center">
          <h1 className="font-display text-2xl font-bold">Something went wrong</h1>
          <p className="mt-3 text-sm text-[var(--soft)]">{friendly}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex min-h-[42px] items-center justify-center rounded-full bg-[var(--ink)] px-6 py-2 text-sm font-semibold text-[var(--bg)] transition hover:opacity-90"
          >
            Reload page
          </button>
        </div>
      </div>
    );
  }
}
