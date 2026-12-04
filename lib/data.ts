import rosterFixture from '@/data/roster.v1.json';
import recordsFixture from '@/data/records.v1.json';
import { validateFixtures } from './schema.mjs';

const { roster, records, sources } = validateFixtures(rosterFixture, recordsFixture);

export { sources };
export { normalize, formatDate, normalizeAmount } from './format.mjs';
export const { members, places, constituencies, parties, seatChanges } = roster;
export const { attendance, bills, declarations, sittings, votes } = records;
export const term = '2024–2028';
export const snapshot = sources.map(source => source.checked).sort().at(-1) ?? '2026-12-04';
export const chamberSeats = constituencies.reduce((sum, row) => sum + row.seats, 48);

export type Member = (typeof members)[number];
export type Source = (typeof sources)[number];
export type Place = (typeof places)[number];

export function byId<Row extends { id: string | number }>(collection: readonly Row[], id: Row['id']) {
  return collection.find(row => row.id === id);
}

export function sourceFor(id: string) {
  const source = byId(sources, id);
  if (!source) throw new Error(`Unknown source: ${id}`);
  return source;
}

export function partyFor(member: Member) {
  const party = byId(parties, member.partyId);
  if (!party) throw new Error(`Unknown election party: ${member.partyId}`);
  return party;
}

export function mandateLabel(member: Member) {
  return member.mandate === 'list' ? 'Намын жагсаалт' : `${member.constituency}-р тойрог`;
}
