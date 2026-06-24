import { useState } from 'react';
import { Table, Tag, Typography } from 'antd';
import { useAuditLogs } from '@/entities/event/api';
import type { AuditLog } from '@/entities/event/types';
import { formatDateTime } from '@/shared/lib/format';

const ACTION_COLORS: Record<string, string> = {
  LOGIN: 'blue',
  REGISTER: 'green',
  THROW_TRASH: 'cyan',
  LINK_APARTMENT: 'geekblue',
  DELETE_USER: 'red',
  DELETE_BUILDING: 'red',
};

export function AuditPage() {
  const [page, setPage] = useState(1);
  const pageSize = 30;
  const { data, isLoading } = useAuditLogs(page, pageSize);

  return (
    <div>
      <Typography.Title level={3}>Журнал действий (аудит)</Typography.Title>
      <Table<AuditLog>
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
          { title: 'Время', dataIndex: 'createdAt', render: (v) => formatDateTime(v), width: 180 },
          { title: 'Субъект', dataIndex: 'actor', width: 160 },
          {
            title: 'Действие',
            dataIndex: 'action',
            render: (a: string) => <Tag color={ACTION_COLORS[a] ?? 'default'}>{a}</Tag>,
          },
          { title: 'Детали', dataIndex: 'details', render: (v) => v ?? '—' },
        ]}
      />
    </div>
  );
}
