/** Sessions with miles count as business trips in the mileage log. */
import { listSessions, toRow } from './office.mts';

export async function sessionTrips(year: number) {
  return (await listSessions()).map(toRow)
    .filter((r) => r.miles > 0 && r.date.startsWith(`${year}-`) && r.status !== 'void')
    .map((r) => ({ id: r.id, date: r.date, miles: r.miles, purpose: `${r.service}: ${r.client}${r.location ? `, ${r.location}` : ''}` }));
}
