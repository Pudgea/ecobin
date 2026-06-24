import { Button, Space, message } from 'antd';
import { FileExcelOutlined, FilePdfOutlined } from '@ant-design/icons';
import { apiClient } from '@/shared/api/client';
import { downloadBlob } from '@/shared/lib/format';

// Кнопки экспорта журнала событий в Excel и PDF
export function ExportReports() {
  const handleExport = async (format: 'xlsx' | 'pdf') => {
    try {
      const res = await apiClient.get(`/api/admin/export/events.${format}`, {
        responseType: 'blob',
      });
      downloadBlob(res.data, `access-events.${format}`);
    } catch {
      message.error('Не удалось сформировать отчёт');
    }
  };

  return (
    <Space>
      <Button icon={<FileExcelOutlined />} onClick={() => handleExport('xlsx')}>
        Excel
      </Button>
      <Button icon={<FilePdfOutlined />} onClick={() => handleExport('pdf')}>
        PDF
      </Button>
    </Space>
  );
}
