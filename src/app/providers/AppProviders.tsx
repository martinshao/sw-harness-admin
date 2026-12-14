import { useEffect, useState, type ReactNode } from 'react';
import { App as AntApp, ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { type QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createApiQueryClient } from '@/shared/api/query';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';

export function AppProviders({
  children,
  queryClient,
}: {
  children: ReactNode;
  queryClient?: QueryClient;
}) {
  const [client] = useState(() => queryClient ?? createApiQueryClient());
  useEffect(() => {
    const reset = () => client.clear();
    window.addEventListener('saas-hub:mock-reset', reset);
    return () => window.removeEventListener('saas-hub:mock-reset', reset);
  }, [client]);
  return (
    <ErrorBoundary>
      <ConfigProvider
        locale={zhCN}
        button={{ autoInsertSpace: false }}
        theme={{
          token: {
            colorPrimary: '#0969da',
            borderRadius: 6,
            colorBgLayout: '#f4f6f9',
            colorBorder: '#dfe5ec',
            colorBorderSecondary: '#edf0f4',
            colorText: '#202632',
            colorTextSecondary: '#647083',
            fontSize: 14,
            controlHeight: 32,
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif',
          },
        }}
      >
        <AntApp>
          <QueryClientProvider client={client}>{children}</QueryClientProvider>
        </AntApp>
      </ConfigProvider>
    </ErrorBoundary>
  );
}
