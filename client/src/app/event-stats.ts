// Shape of the answer of GET /api/stats (server/index.js, lab 2 task 2)
export interface EventStats {
  count: number;
  totalCapacity: number;
  nextEvent: {
    id: number;
    title: string;
    date: string;
  } | null;
}