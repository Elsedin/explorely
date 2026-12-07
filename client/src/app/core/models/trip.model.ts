// TripItem is a placeholder for M6 (activities / attractions per day).
export interface TripItem {
  id: string;
  title: string;
}

export interface TripDay {
  dayNumber: number;
  title: string;
  items: TripItem[];
}

export interface Trip {
  id: number;
  name: string;
  destinationId: number;
  startDate: string; // yyyy-mm-dd (HTML date input format)
  endDate: string;
  days: TripDay[];
}
