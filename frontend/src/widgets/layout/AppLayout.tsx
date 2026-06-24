import { Layout, Menu, Button, theme } from 'antd';
import {
  DashboardOutlined,
  LineChartOutlined,
  TeamOutlined,
  HomeOutlined,
  UnorderedListOutlined,
  FileSearchOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/shared/config/constants';
import { logout } from '@/features/auth/model';

const { Header, Sider, Content } = Layout;

const items = [
  { key: ROUTES.dashboard, icon: <DashboardOutlined />, label: <Link to={ROUTES.dashboard}>Дашборд</Link> },
  { key: ROUTES.analytics, icon: <LineChartOutlined />, label: <Link to={ROUTES.analytics}>Аналитика</Link> },
  { key: ROUTES.users, icon: <TeamOutlined />, label: <Link to={ROUTES.users}>Пользователи</Link> },
  { key: ROUTES.buildings, icon: <HomeOutlined />, label: <Link to={ROUTES.buildings}>Дома и квартиры</Link> },
  { key: ROUTES.events, icon: <UnorderedListOutlined />, label: <Link to={ROUTES.events}>Журнал событий</Link> },
  { key: ROUTES.audit, icon: <FileSearchOutlined />, label: <Link to={ROUTES.audit}>Аудит</Link> },
];

export function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = theme.useToken();

  const handleLogout = () => {
    logout();
    navigate(ROUTES.login);
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider breakpoint="lg" collapsedWidth="0" theme="dark">
        <div
          style={{
            color: '#fff',
            padding: 16,
            fontWeight: 600,
            fontSize: 16,
            textAlign: 'center',
          }}
        >
          ♻️ ТБО Монитор
        </div>
        <Menu theme="dark" mode="inline" selectedKeys={[location.pathname]} items={items} />
      </Sider>
      <Layout>
        <Header
          style={{
            background: token.colorBgContainer,
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            paddingInline: 24,
          }}
        >
          <Button icon={<LogoutOutlined />} onClick={handleLogout}>
            Выйти
          </Button>
        </Header>
        <Content style={{ margin: 24 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
