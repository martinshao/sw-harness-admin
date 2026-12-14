import { useRef, useState } from 'react';
import { Button, Drawer, Grid, Layout, Menu, Typography } from 'antd';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Icon } from '@/shared/components/Icon';
import { appConfig } from '../config/env';
const destinations = [
  { path: '/customers', title: '客户管理', icon: 'customers' },
  { path: '/plans', title: '套餐管理', icon: 'plans' },
] as const;
export function AdminLayout() {
  const location = useLocation();
  const { pathname, search } = location;
  const [collapsed, setCollapsed] = useState(false),
    [mobileOpen, setMobileOpen] = useState(false);
  const screens = Grid.useBreakpoint();
  const mobile = screens.lg === false;
  const menuButton = useRef<HTMLButtonElement>(null);
  const [recent, setRecent] = useState<Record<string, string>>({});
  // Keep committed query strings when switching the two real workspaces.
  const links = destinations.map((item) => ({
    ...item,
    to:
      item.path === pathname
        ? pathname + search
        : (recent[item.path] ?? item.path),
  }));
  const title =
    destinations.find((item) => item.path === pathname)?.title ?? '页面未找到';
  const remember = () =>
    setRecent((previous) => ({ ...previous, [pathname]: pathname + search }));
  const navigate = () => {
    remember();
    setMobileOpen(false);
  };
  const menu = (
    <nav aria-label="管理中心">
      <div className="navigation-label">业务管理</div>
      <Menu
        mode="inline"
        selectedKeys={[pathname]}
        inlineCollapsed={!mobile && collapsed}
        items={links.map((item) => ({
          key: item.path,
          icon: <Icon name={item.icon} size={18} />,
          label: (
            <Link to={item.to} onClick={navigate}>
              {item.title}
            </Link>
          ),
        }))}
      />
    </nav>
  );
  return (
    <Layout className="app-shell">
      <a className="skip-link" href="#main-content">
        跳转到内容
      </a>
      <Layout.Sider
        width={208}
        collapsedWidth={64}
        collapsed={collapsed}
        trigger={null}
        className={`sidebar ${mobile ? 'sidebar-mobile' : ''}`}
      >
        <div className="brand">
          <span className="brand-symbol" aria-hidden="true">
            S
          </span>
          {!collapsed && <span>{appConfig.title}</span>}
        </div>
        {menu}
        {!collapsed && (
          <div className="sidebar-note">
            <span className="workspace-dot" />
            企业运营管理平台
          </div>
        )}
      </Layout.Sider>
      <Drawer
        className="mobile-navigation"
        title={
          <span className="drawer-brand">
            SaaS Hub <small>管理控制台</small>
          </span>
        }
        placement="left"
        size={252}
        open={mobile && mobileOpen}
        onClose={() => setMobileOpen(false)}
        afterOpenChange={(open) => {
          if (!open) {
            setMobileOpen(false);
            menuButton.current?.focus();
          }
        }}
      >
        {mobile && menu}
      </Drawer>
      <Layout className="workspace-layout">
        <Layout.Header className="app-header">
          <div className="header-leading">
            <Button
              ref={menuButton}
              type="text"
              className="navigation-toggle"
              aria-label={
                mobile ? '打开导航菜单' : collapsed ? '展开侧栏' : '收起侧栏'
              }
              aria-expanded={mobile ? mobileOpen : !collapsed}
              icon={
                <Icon
                  name={mobile || collapsed ? 'menu' : 'collapse'}
                  size={18}
                />
              }
              onClick={() => {
                if (mobile) setMobileOpen(true);
                else setCollapsed((value) => !value);
              }}
            />
            <div className="header-breadcrumb">
              <span>管理中心</span>
              <span className="breadcrumb-divider">/</span>
              <strong>{title}</strong>
            </div>
          </div>
          <div className="header-context">
            <span className="workspace-dot" />
            <span>运营工作台</span>
            <span className="operator-mark" aria-hidden="true">
              OP
            </span>
          </div>
        </Layout.Header>
        <nav className="workspace-tabs" aria-label="工作区快捷导航">
          {links.map((item) => (
            <Link
              key={item.path}
              className={`workspace-tab ${pathname === item.path ? 'is-active' : ''}`}
              to={item.to}
              aria-current={pathname === item.path ? 'page' : undefined}
              aria-label={`${item.title}工作区`}
              onClick={remember}
            >
              <Icon name={item.icon} size={14} />
              <span>{item.title}</span>
              {pathname === item.path && <span className="tab-indicator" />}
            </Link>
          ))}
        </nav>
        <Layout.Content
          id="main-content"
          tabIndex={-1}
          className="main-content"
        >
          <div className="page-heading">
            <Typography.Title level={1}>{title}</Typography.Title>
            <span>业务管理</span>
          </div>
          <Outlet />
        </Layout.Content>
      </Layout>
    </Layout>
  );
}
