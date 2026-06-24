import { Card, Col, Row, Statistic } from 'antd';
import {
  TeamOutlined,
  DeleteOutlined,
  CalendarOutlined,
  HomeOutlined,
} from '@ant-design/icons';
import type { DashboardSummary } from '@/entities/stats/types';

export function StatCards({ summary }: { summary: DashboardSummary }) {
  const cards = [
    { title: 'Зарегистрировано жителей', value: summary.totalUsers, icon: <TeamOutlined />, color: '#1677ff' },
    { title: 'Открытий за сутки', value: summary.opensToday, icon: <DeleteOutlined />, color: '#52c41a' },
    { title: 'Открытий за месяц', value: summary.opensMonth, icon: <CalendarOutlined />, color: '#722ed1' },
    { title: 'Квартир в системе', value: summary.totalApartments, icon: <HomeOutlined />, color: '#fa8c16' },
  ];

  return (
    <Row gutter={[16, 16]}>
      {cards.map((c) => (
        <Col xs={24} sm={12} lg={6} key={c.title}>
          <Card>
            <Statistic
              title={c.title}
              value={c.value}
              prefix={<span style={{ color: c.color }}>{c.icon}</span>}
              valueStyle={{ color: c.color }}
            />
          </Card>
        </Col>
      ))}
    </Row>
  );
}
