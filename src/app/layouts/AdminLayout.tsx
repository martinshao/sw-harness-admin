import { Layout, Menu, Typography } from 'antd';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { appConfig } from '../config/env';

export function AdminLayout() {
  const { pathname } = useLocation();
  const title =
    pathname === '/customers'
      ? '客户管理'
      : pathname === '/plans'
        ? '套餐管理'
        : '页面未找到';
  return (
    <Layout className="app-shell">
      <a className="skip-link" href="#main-content">
        跳转到内容
      </a>
      <Layout.Sider breakpoint="lg" collapsedWidth={0} className="sidebar">
        <div className="brand">{appConfig.title}</div>
        <nav aria-label="管理中心">
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[pathname]}
            items={[
              {
                key: '/customers',
                label: <Link to="/customers">客户管理</Link>,
              },
              { key: '/plans', label: <Link to="/plans">套餐管理</Link> },
            ]}
          />
        </nav>
        <div className="sidebar-note">企业运营管理平台</div>
      </Layout.Sider>
      <Layout>
        <Layout.Header className="app-header">
          <span>管理中心 / {title}</span>
          <span>运营工作台</span>
        </Layout.Header>
        <Layout.Content
          id="main-content"
          tabIndex={-1}
          className="main-content"
        >
          <Typography.Title level={1}>{title}</Typography.Title>
          <Outlet />
        </Layout.Content>
      </Layout>
    </Layout>
  );
}
