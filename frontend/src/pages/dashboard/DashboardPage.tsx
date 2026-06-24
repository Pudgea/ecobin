import { Card, Col, Row, Spin, Table, Typography } from 'antd';
import { useDashboard } from '@/entities/stats/api';
import { StatCards } from '@/widgets/stat-cards/StatCards';
import { ByBuildingChart } from '@/widgets/activity-charts/charts';
import type { ApartmentActivity, EntranceActivity } from '@/entities/stats/types';

export function DashboardPage() {
  const { data, isLoading } = useDashboard();

  if (isLoading || !data) return <Spin size="large" style={{ display: 'block', margin: '80px auto' }} />;

  return (
    <div>
      <Typography.Title level={3}>Дашборд</Typography.Title>

      <StatCards summary={data.summary} />

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <ByBuildingChart data={data.byBuilding} />
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Активность по подъездам">
            <Table<EntranceActivity>
              size="small"
              rowKey="entranceId"
              dataSource={data.byEntrance}
              pagination={{ pageSize: 5 }}
              columns={[
                { title: 'Дом', dataIndex: 'buildingName' },
                { title: 'Подъезд', dataIndex: 'number' },
                { title: 'Открытий', dataIndex: 'count', sorter: (a, b) => a.count - b.count },
              ]}
            />
          </Card>
        </Col>
        <Col xs={24}>
          <Card title="Активность по квартирам">
            <Table<ApartmentActivity>
              size="small"
              rowKey="apartmentId"
              dataSource={data.byApartment}
              pagination={{ pageSize: 8 }}
              columns={[
                { title: 'Дом', dataIndex: 'buildingName' },
                { title: 'Подъезд', dataIndex: 'entranceNumber' },
                { title: 'Квартира', dataIndex: 'number' },
                { title: 'Открытий', dataIndex: 'count', sorter: (a, b) => a.count - b.count, defaultSortOrder: 'descend' },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
