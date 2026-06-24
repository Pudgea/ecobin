import { useState } from 'react';
import { Button, Input, Popconfirm, Space, Switch, Table, Tag, Typography, message } from 'antd';
import { useUsers, useUpdateUser, useDeleteUser } from '@/entities/user/api';
import type { User } from '@/entities/user/types';
import { formatDate } from '@/shared/lib/format';

export function UsersPage() {
  const [search, setSearch] = useState('');
  const { data: users, isLoading } = useUsers(search || undefined);
  const updateUser = useUpdateUser();
  const deleteUser = useDeleteUser();

  const toggleActive = (user: User, isActive: boolean) => {
    updateUser.mutate(
      { id: user.id, data: { isActive } },
      { onSuccess: () => message.success('Статус обновлён') },
    );
  };

  return (
    <div>
      <Typography.Title level={3}>Пользователи</Typography.Title>
      <Input.Search
        placeholder="Поиск по имени / username"
        allowClear
        onSearch={setSearch}
        style={{ maxWidth: 360, marginBottom: 16 }}
      />
      <Table<User>
        rowKey="id"
        loading={isLoading}
        dataSource={users}
        columns={[
          { title: 'ID', dataIndex: 'id', width: 70 },
          {
            title: 'Имя',
            render: (_v, u) => u.firstName ?? u.username ?? '—',
          },
          { title: 'Username', dataIndex: 'username', render: (v) => (v ? `@${v}` : '—') },
          {
            title: 'Квартира',
            render: (_v, u) =>
              u.apartment
                ? `${u.apartment.entrance.building.name}, под. ${u.apartment.entrance.number}, кв. ${u.apartment.number}`
                : <Tag>не привязана</Tag>,
          },
          { title: 'Регистрация', dataIndex: 'createdAt', render: (v) => formatDate(v) },
          {
            title: 'Активен',
            render: (_v, u) => (
              <Switch checked={u.isActive} onChange={(c) => toggleActive(u, c)} />
            ),
          },
          {
            title: 'Действия',
            render: (_v, u) => (
              <Space>
                <Popconfirm
                  title="Удалить пользователя?"
                  onConfirm={() =>
                    deleteUser.mutate(u.id, { onSuccess: () => message.success('Удалён') })
                  }
                >
                  <Button danger size="small">
                    Удалить
                  </Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />
    </div>
  );
}
