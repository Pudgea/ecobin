import { Button, Card, Form, Input, Typography, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { useLogin } from '@/features/auth/model';
import { ROUTES } from '@/shared/config/constants';

export function LoginPage() {
  const navigate = useNavigate();
  const login = useLogin();

  const onFinish = (values: { email: string; password: string }) => {
    login.mutate(values, {
      onSuccess: () => navigate(ROUTES.dashboard),
      onError: () => message.error('Неверный email или пароль'),
    });
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f0f2f5',
      }}
    >
      <Card style={{ width: 380 }}>
        <Typography.Title level={3} style={{ textAlign: 'center' }}>
          ♻️ ТБО Монитор
        </Typography.Title>
        <Typography.Paragraph type="secondary" style={{ textAlign: 'center' }}>
          Панель администратора
        </Typography.Paragraph>
        <Form layout="vertical" onFinish={onFinish} initialValues={{ email: 'admin@example.com' }}>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="admin@example.com" />
          </Form.Item>
          <Form.Item name="password" label="Пароль" rules={[{ required: true }]}>
            <Input.Password placeholder="••••••••" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={login.isPending}>
            Войти
          </Button>
        </Form>
      </Card>
    </div>
  );
}
