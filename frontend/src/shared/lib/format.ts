import dayjs from 'dayjs';

export const formatDateTime = (d: string | Date) => dayjs(d).format('DD.MM.YYYY HH:mm');
export const formatDate = (d: string | Date) => dayjs(d).format('DD.MM.YYYY');

// Скачивание файла-отчёта из blob-ответа
export function downloadBlob(data: Blob, filename: string) {
  const url = URL.createObjectURL(data);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
