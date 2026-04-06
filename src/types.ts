export interface POI {
  id: string;
  lat: number;
  lng: number;
  name: string;
  description: string;
  nickname: string;
  canSleep: boolean;
  canFire: boolean;
  hasShelter: boolean;
  notes?: string;
  photos?: string[];
}

export interface RoutePoint {
  lat: number;
  lng: number;
}

export interface SavedRoute {
  id: string;
  name: string;
  start: RoutePoint;
  end: RoutePoint;
  distance: number;
  time: number;
  notes?: string;
  photos?: string[];
}
