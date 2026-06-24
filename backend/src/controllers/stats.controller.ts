import { Request, Response } from 'express';
import * as stats from '../services/stats.service';

export async function dashboard(_req: Request, res: Response) {
  const [summary, byBuilding, byEntrance, byApartment] = await Promise.all([
    stats.getDashboard(),
    stats.activityByBuilding(),
    stats.activityByEntrance(),
    stats.activityByApartment(),
  ]);
  res.json({ summary, byBuilding, byEntrance, byApartment });
}

export async function analytics(req: Request, res: Response) {
  const days = Number(req.query.days ?? 30);
  const [byDay, byHour, topApartments, byBuilding, forecastData] = await Promise.all([
    stats.usageByDay(days),
    stats.usageByHour(),
    stats.activityByApartment(10),
    stats.activityByBuilding(),
    stats.forecast(7),
  ]);
  res.json({ byDay, byHour, topApartments, byBuilding, forecast: forecastData });
}
