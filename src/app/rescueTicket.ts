// Hand-off between a lesson and the Cứu bóng screen (survives the hash navigation).
export interface RescueTicket {
  match: number | null;
  lesson: number | null;
  plays: number;
  round: number;
  hintsUsed: number;
  misses: number;
  expected: number[];
  rescued?: boolean;
}

const KEY = 'drn.rescue';

export function saveTicket(t: RescueTicket): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(t));
  } catch {
    // ignore: Cứu bóng then starts from a solved picture
  }
}

export function loadTicket(): RescueTicket | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as RescueTicket) : null;
  } catch {
    return null;
  }
}

export function clearTicket(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
