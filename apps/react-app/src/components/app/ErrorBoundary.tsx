import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * Last line of defence for render errors: the page shows a readable message with a way out
 * instead of a blank screen. React has no hook for this, so it stays a class.
 */
export class ErrorBoundary extends Component<Props, State> {
  override state: State = { error: null };

  static getDerivedStateFromError(error: unknown): State {
    return { error: error instanceof Error ? error : new Error(String(error)) };
  }

  override componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('[react-app] render error', error, info.componentStack);
  }

  private reset = () => this.setState({ error: null });

  override render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <main className="mx-auto max-w-prose px-4 py-16">
        <div role="alert">
          <h1 className="text-2xl font-semibold tracking-tight">Something went wrong</h1>
          <p className="text-muted-foreground mt-3 leading-relaxed">
            This page hit an error it could not recover from. Try again, or go back to the lab
            index.
          </p>
          <pre className="bg-muted mt-4 overflow-x-auto rounded-md p-3 text-xs">
            {error.message}
          </pre>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={this.reset}>Try again</Button>
          <Button asChild variant="outline">
            <a href="/lab/">Lab index</a>
          </Button>
        </div>
      </main>
    );
  }
}
