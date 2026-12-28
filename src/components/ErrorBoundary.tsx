import { Component, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#100B0A] text-[#F5F1EA] flex items-center justify-center p-6">
          <div className="max-w-md w-full hairline-brass rounded-lg p-6 text-center">
            <AlertTriangle className="w-8 h-8 text-[#E5B352] mx-auto mb-3" />
            <h2 className="font-display text-2xl uppercase tracking-wide">
              Something went wrong
            </h2>
            <p className="text-sm text-[#C9BFB4] mt-2 break-words">
              Please refresh the page to continue.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold uppercase tracking-wider bg-[#E5B352] text-[#100B0A] rounded hover:bg-[#F0C46C] cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
