import { Component, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';

interface Props {
  children: ReactNode;
  /** 실험실별 경계일 때 표시할 이름 */
  scope?: string;
}
interface State {
  error: Error | null;
}

/** 전역·실험실별 오류 경계. 오류 내용을 외부로 전송하지 않습니다. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="card mx-auto my-10 max-w-2xl p-8 text-center">
        <AlertTriangle aria-hidden className="mx-auto mb-3 h-10 w-10 text-danger" />
        <h2 className="text-2xl">{this.props.scope ? `${this.props.scope}에서 문제가 발생했습니다` : '화면을 표시하는 중 문제가 발생했습니다'}</h2>
        <p className="mt-2 text-muted">페이지를 새로 고치면 대부분 해결됩니다. 새로 고치면 입력한 API 키도 다시 입력해야 합니다.</p>
        <details className="mt-4 text-left text-sm text-muted">
          <summary className="cursor-pointer">개발자 정보</summary>
          <pre className="mt-2 whitespace-pre-wrap">{this.state.error.name}: {this.state.error.message}</pre>
        </details>
        <div className="mt-6 flex justify-center gap-2">
          <button type="button" className="btn-secondary" onClick={() => this.setState({ error: null })}>
            다시 시도
          </button>
          <a className="btn-primary no-underline" href="/">
            홈으로
          </a>
        </div>
      </div>
    );
  }
}
