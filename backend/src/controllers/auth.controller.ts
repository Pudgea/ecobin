import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma';
import { signToken } from '../utils/jwt';
import { ApiError } from '../utils/ApiError';
import { audit } from '../utils/audit';

export async function login(req: Request, res: Response) {
  const { email, password } = req.body as { email: string; password: string };
  const admin = await prisma.admin.findUnique({ where: { email } });
  if (!admin || !(await bcrypt.compare(password, admin.password))) {
    throw ApiError.unauthorized('Неверный email или пароль');
  }
  const token = signToken({ sub: admin.id, email: admin.email, role: 'ADMIN' });
  await audit(`admin:${admin.id}`, 'LOGIN');
  res.json({ token, admin: { id: admin.id, email: admin.email, name: admin.name } });
}

export async function me(req: Request, res: Response) {
  const admin = await prisma.admin.findUnique({
    where: { id: req.admin!.sub },
    select: { id: true, email: true, name: true },
  });
  res.json(admin);
}
