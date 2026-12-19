import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Application Error:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-[#F6F6F4] flex items-center justify-center px-4">
          <section className="w-full max-w-md bg-white border border-[#E5E4DF] rounded-xl p-8 text-center">
            <h1 className="font-display text-xl font-bold text-[#141518] mb-2">
              화면을 불러오지 못했습니다
            </h1>
            <p className="text-sm text-[#5A5954] leading-relaxed mb-6">
              일시적인 오류가 발생했습니다. 페이지를 새로 고쳐 다시 시도해 주세요.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#141518] text-white text-sm font-medium hover:bg-[#2B2D33] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              새로 고침
            </button>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
