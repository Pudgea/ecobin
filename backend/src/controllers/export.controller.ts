import { Request, Response } from 'express';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import { prisma } from '../config/prisma';

async function getEvents(limit = 1000) {
  return prisma.accessEvent.findMany({
    include: {
      user: { include: { apartment: { include: { entrance: { include: { building: true } } } } } },
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

function locate(user: Awaited<ReturnType<typeof getEvents>>[number]['user']) {
  if (!user?.apartment) return '—';
  const a = user.apartment;
  return `${a.entrance.building.name}, под. ${a.entrance.number}, кв. ${a.number}`;
}

// Экспорт журнала событий в Excel
export async function exportEventsExcel(_req: Request, res: Response) {
  const events = await getEvents();
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('События доступа');
  ws.columns = [
    { header: 'ID', key: 'id', width: 8 },
    { header: 'Дата/время', key: 'createdAt', width: 22 },
    { header: 'Пользователь', key: 'user', width: 24 },
    { header: 'Адрес', key: 'address', width: 40 },
    { header: 'Статус', key: 'status', width: 12 },
    { header: 'Сообщение', key: 'message', width: 30 },
  ];
  ws.getRow(1).font = { bold: true };
  events.forEach((e) => {
    ws.addRow({
      id: e.id,
      createdAt: e.createdAt.toLocaleString('ru-RU'),
      user: e.user ? (e.user.firstName ?? e.user.username ?? e.user.telegramId.toString()) : '—',
      address: locate(e.user),
      status: e.status === 'SUCCESS' ? 'Успешно' : 'Ошибка',
      message: e.message ?? '',
    });
  });

  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  );
  res.setHeader('Content-Disposition', 'attachment; filename="access-events.xlsx"');
  await wb.xlsx.write(res);
  res.end();
}

// Экспорт журнала событий в PDF
export async function exportEventsPdf(_req: Request, res: Response) {
  const events = await getEvents(200);
  const doc = new PDFDocument({ margin: 36, size: 'A4' });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="access-events.pdf"');
  doc.pipe(res);

  doc.fontSize(16).text('Отчёт: события доступа к контейнерной площадке', { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(9).fillColor('#666').text(`Сформировано: ${new Date().toLocaleString('ru-RU')}`, {
    align: 'center',
  });
  doc.moveDown(1).fillColor('#000');

  events.forEach((e) => {
    const line = `#${e.id}  ${e.createdAt.toLocaleString('ru-RU')}  |  ${
      e.user ? e.user.firstName ?? e.user.username ?? e.user.telegramId.toString() : '—'
    }  |  ${locate(e.user)}  |  ${e.status === 'SUCCESS' ? 'OK' : 'FAIL'}`;
    doc.fontSize(9).text(line);
  });

  doc.end();
}
