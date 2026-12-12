import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Alert, Button } from 'antd';

export class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application render error', error, info.componentStack);
  }
  render() {
    if (this.state.failed)
      return (
        <div className="error-boundary">
          <Alert
            type="error"
            title="页面暂时无法显示"
            description="请重新加载页面后重试。"
          />
          <Button onClick={() => window.location.reload()}>重新加载</Button>
        </div>
      );
    return this.props.children;
  }
}
