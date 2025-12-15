export interface CellData {
  id: string;
  value: number | null;
  marked: boolean;
}

export interface TicketData {
  id: string;
  grid: CellData[][]; // 3 rows x 9 columns
  color: string;
}

export type TicketColor = 'blue' | 'purple' | 'green' | 'orange' | 'pink';
