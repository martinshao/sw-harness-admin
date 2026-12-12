import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';

it('P1-T07: catches render failures and exposes recovery', () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  function Broken(): never {
    throw new Error('deliberate render failure');
  }
  render(
    <ErrorBoundary>
      <Broken />
    </ErrorBoundary>,
  );
  expect(screen.getByRole('alert')).toHaveTextContent('页面暂时无法显示');
  expect(screen.getByRole('button', { name: '重新加载' })).toBeVisible();
});
