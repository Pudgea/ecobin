export interface DashboardSummary {
  totalUsers: number;
  activeUsers: number;
  opensToday: number;
  opensMonth: number;
  totalBuildings: number;
  totalApartments: number;
}

export interface BuildingActivity {
  buildingId: number;
  name: string;
  count: number;
}

export interface EntranceActivity {
  entranceId: number;
  number: number;
  buildingName: string;
  count: number;
}

export interface ApartmentActivity {
  apartmentId: number;
  number: number;
  entranceNumber: number;
  buildingName: string;
  count: number;
}

export interface DashboardData {
  summary: DashboardSummary;
  byBuilding: BuildingActivity[];
  byEntrance: EntranceActivity[];
  byApartment: ApartmentActivity[];
}

export interface AnalyticsData {
  byDay: { day: string; count: number }[];
  byHour: { hour: number; count: number }[];
  topApartments: ApartmentActivity[];
  byBuilding: BuildingActivity[];
  forecast: { day: string; predicted: number }[];
}
