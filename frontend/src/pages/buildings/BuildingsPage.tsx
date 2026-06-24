import { useState } from 'react';
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Row,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import {
  useBuildings,
  useApartments,
  useCreateBuilding,
  useDeleteBuilding,
  useCreateEntrance,
  useCreateApartment,
} from '@/entities/building/api';
import type { Building, Apartment } from '@/entities/building/types';

export function BuildingsPage() {
  const { data: buildings, isLoading } = useBuildings();
  const createBuilding = useCreateBuilding();
  const deleteBuilding = useDeleteBuilding();
  const createEntrance = useCreateEntrance();

  const [buildingModal, setBuildingModal] = useState(false);
  const [selectedEntrance, setSelectedEntrance] = useState<number | undefined>();
  const [form] = Form.useForm();

  const onCreateBuilding = (v: { name: string; address: string }) => {
    createBuilding.mutate(v, {
      onSuccess: () => {
        message.success('Дом добавлен');
        setBuildingModal(false);
        form.resetFields();
      },
    });
  };

  return (
    <div>
      <Space style={{ marginBottom: 16, justifyContent: 'space-between', width: '100%' }}>
        <Typography.Title level={3} style={{ margin: 0 }}>
          Дома и квартиры
        </Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setBuildingModal(true)}>
          Добавить дом
        </Button>
      </Space>

      <Row gutter={[16, 16]}>
        {buildings?.map((b: Building) => (
          <Col xs={24} lg={12} key={b.id}>
            <Card
              title={b.name}
              extra={
                <Popconfirm
                  title="Удалить дом со всеми подъездами и квартирами?"
                  onConfirm={() => deleteBuilding.mutate(b.id)}
                >
                  <Button danger size="small">
                    Удалить
                  </Button>
                </Popconfirm>
              }
            >
              <Typography.Text type="secondary">{b.address}</Typography.Text>
              <div style={{ marginTop: 12 }}>
                <Space wrap>
                  {b.entrances.map((e) => (
                    <Tag.CheckableTag
                      key={e.id}
                      checked={selectedEntrance === e.id}
                      onChange={() => setSelectedEntrance(e.id)}
                    >
                      Подъезд {e.number} ({e._count?.apartments ?? 0} кв.)
                    </Tag.CheckableTag>
                  ))}
                  <Button
                    size="small"
                    onClick={() =>
                      createEntrance.mutate({
                        buildingId: b.id,
                        number: b.entrances.length + 1,
                      })
                    }
                  >
                    + подъезд
                  </Button>
                </Space>
              </div>
            </Card>
          </Col>
        ))}
        {!isLoading && buildings?.length === 0 && (
          <Col span={24}>
            <Card>Домов пока нет. Добавьте первый.</Card>
          </Col>
        )}
      </Row>

      {selectedEntrance && <ApartmentsPanel entranceId={selectedEntrance} />}

      <Modal
        title="Новый дом"
        open={buildingModal}
        onCancel={() => setBuildingModal(false)}
        onOk={() => form.submit()}
        confirmLoading={createBuilding.isPending}
      >
        <Form form={form} layout="vertical" onFinish={onCreateBuilding}>
          <Form.Item name="name" label="Название" rules={[{ required: true }]}>
            <Input placeholder="Дом №1" />
          </Form.Item>
          <Form.Item name="address" label="Адрес" rules={[{ required: true }]}>
            <Input placeholder="ул. Чистая, д. 1" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

function ApartmentsPanel({ entranceId }: { entranceId: number }) {
  const { data: apartments, isLoading } = useApartments(entranceId);
  const createApartment = useCreateApartment();
  const [form] = Form.useForm();

  const onAdd = (v: { number: number; floor?: number }) => {
    createApartment.mutate(
      { entranceId, ...v },
      {
        onSuccess: () => {
          message.success('Квартира добавлена');
          form.resetFields();
        },
        onError: () => message.error('Квартира с таким номером уже есть'),
      },
    );
  };

  return (
    <Card title="Квартиры выбранного подъезда" style={{ marginTop: 16 }}>
      <Form form={form} layout="inline" onFinish={onAdd} style={{ marginBottom: 16 }}>
        <Form.Item name="number" rules={[{ required: true }]}>
          <InputNumber placeholder="№ квартиры" min={1} />
        </Form.Item>
        <Form.Item name="floor">
          <InputNumber placeholder="Этаж" min={1} />
        </Form.Item>
        <Button type="primary" htmlType="submit" icon={<PlusOutlined />}>
          Добавить
        </Button>
      </Form>
      <Table<Apartment>
        rowKey="id"
        size="small"
        loading={isLoading}
        dataSource={apartments}
        pagination={{ pageSize: 10 }}
        columns={[
          { title: 'Квартира', dataIndex: 'number' },
          { title: 'Этаж', dataIndex: 'floor', render: (v) => v ?? '—' },
          { title: 'Жителей', render: (_v, a) => a._count?.users ?? 0 },
        ]}
      />
    </Card>
  );
}
