'use client';

import { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/button';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="flex min-h-[400px] flex-col items-center justify-center p-8 text-center">
          <h2 className="mb-2 text-xl font-semibold">Đã xảy ra lỗi</h2>
          <p className="mb-4 text-muted-foreground">
            Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau.
          </p>
          <Button
            onClick={() => this.setState({ hasError: false, error: undefined })}
          >
            Thử lại
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}
