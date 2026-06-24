export interface Entrance {
  id: number;
  number: number;
  buildingId: number;
  _count?: { apartments: number };
}

export interface Building {
  id: number;
  name: string;
  address: string;
  entrances: Entrance[];
}

export interface Apartment {
  id: number;
  number: number;
  floor?: number;
  entranceId: number;
  entrance: { number: number; building: { name: string } };
  _count?: { users: number };
}
