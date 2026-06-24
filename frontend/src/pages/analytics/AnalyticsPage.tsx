import { Card, Col, Row, Spin, Table, Typography } from 'antd';
import { useAnalytics } from '@/entities/stats/api';
import {
  UsageByDayChart,
  UsageByHourChart,
  ByBuildingChart,
  ForecastChart,
} from '@/widgets/activity-charts/charts';
import type { ApartmentActivity } from '@/entities/stats/types';

export function AnalyticsPage() {
  const { data, isLoading } = useAnalytics(30);

  if (isLoading || !data) return <Spin size="large" style={{ display: 'block', margin: '80px auto' }} />;

  return (
    <div>
      <Typography.Title level={3}>Аналитика</Typography.Title>

      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <UsageByDayChart data={data.byDay} />
        </Col>
        <Col xs={24} lg={12}>
          <UsageByHourChart data={data.byHour} />
        </Col>
        <Col xs={24} lg={12}>
          <ByBuildingChart data={data.byBuilding} />
        </Col>
        <Col xs={24} lg={12}>
          <ForecastChart data={data.forecast} />
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Самые активные квартиры">
            <Table<ApartmentActivity>
              size="small"
              rowKey="apartmentId"
              dataSource={data.topApartments}
              pagination={false}
              columns={[
                { title: '№', render: (_v, _r, i) => i + 1, width: 50 },
                { title: 'Дом', dataIndex: 'buildingName' },
                { title: 'Подъезд', dataIndex: 'entranceNumber' },
                { title: 'Квартира', dataIndex: 'number' },
                { title: 'Открытий', dataIndex: 'count' },
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
