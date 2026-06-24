import { prisma } from '../config/prisma';

export async function audit(actor: string, action: string, details?: string) {
  try {
    await prisma.auditLog.create({ data: { actor, action, details } });
  } catch (e) {
    // журналирование не должно ломать основной поток
    console.error('audit log error', e);
  }
}
