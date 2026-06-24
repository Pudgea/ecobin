import { useState } from 'react';
import { Space, Table, Tag, Typography } from 'antd';
import { useAccessEvents } from '@/entities/event/api';
import type { AccessEvent } from '@/entities/event/types';
import { formatDateTime } from '@/shared/lib/format';
import { ExportReports } from '@/features/export-reports/ui';

export function EventsPage() {
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const { data, isLoading } = useAccessEvents(page, pageSize);

  return (
    <div>
      <Space style={{ marginBottom: 16, justifyContent: 'space-between', width: '100%' }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Журнал событий
        </Typography.Title>
        <ExportReports />
      </Space>

      <Table<AccessEvent>
        rowKey="id"
        loading={isLoading}
        dataSource={data?.items}
        pagination={{
          current: page,
          pageSize,
          total: data?.total,
          onChange: setPage,
          showSizeChanger: false,
        }}
        columns={[
          { title: 'ID', dataIndex: 'id', width: 70 },
          { title: 'Время', dataIndex: 'createdAt', render: (v) => formatDateTime(v) },
          {
            title: 'Житель',
            render: (_v, e) =>
              e.user ? e.user.firstName ?? e.user.username ?? e.user.telegramId : '—',
          },
          {
            title: 'Адрес',
            render: (_v, e) =>
              e.user?.apartment
                ? `${e.user.apartment.entrance.building.name}, под. ${e.user.apartment.entrance.number}, кв. ${e.user.apartment.number}`
                : '—',
          },
          { title: 'Устройство', dataIndex: 'deviceId' },
          {
            title: 'Статус',
            dataIndex: 'status',
            render: (s: AccessEvent['status']) =>
              s === 'SUCCESS' ? <Tag color="green">Успешно</Tag> : <Tag color="red">Ошибка</Tag>,
          },
        ]}
      />
    </div>
  );
}
