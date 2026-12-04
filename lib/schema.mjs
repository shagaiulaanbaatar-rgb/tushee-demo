import { z } from 'zod';

const id = z.string().regex(/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/);
const text = z.string().trim().min(1);
const date = z.iso.date();
const precisionDate = z.union([date, z.string().regex(/^\d{4}(?:-(?:0[1-9]|1[0-2]))?$/)]);
const url = z.url({ protocol: /^https?$/ });
const sourced = { sourceId: id };
const source = z.object({ id, title: text, publisher: text, url, locator: text.optional(), published: date.optional(), checked: date });
const dateEntry = z.object({ title: text, date: precisionDate, ...sourced });
const description = z.object({ title: text, ...sourced });
const constituency = z.number().int().min(1).max(13);

export const rosterSchema = z.object({
  version: z.literal(1),
  sources: z.array(source),
  parties: z.array(z.object({ id, name: text, aliases: z.array(text), color: z.string().regex(/^#[\da-f]{6}$/i) })),
  constituencies: z.array(z.object({ id: constituency, seats: z.number().int().positive(), ...sourced })),
  places: z.array(z.object({ id, name: text, type: z.enum(['aimag', 'district', 'city']), constituency, aliases: z.array(text) })),
  members: z.array(z.object({
    id, slug: id, name: text, shortName: text, aliases: z.array(text), partyId: id, partySourceId: id.optional(),
    mandate: z.enum(['district', 'list']), constituency: constituency.nullable(), short: z.boolean(), ...sourced,
    portrait: z.object({ src: z.string().regex(/^\/images\//), credit: text, ...sourced }).optional(),
    roles: z.array(z.object({ title: text, start: precisionDate, end: precisionDate.optional(), asOf: date, endSourceId: id.optional(), asOfSourceId: id.optional(), ...sourced })).optional(),
    career: z.array(dateEntry).optional(), education: z.array(dateEntry).optional(),
    profession: description.optional(), committee: description.optional(),
    contact: z.object({ label: text, url, ...sourced }).optional(),
  })),
  seatChanges: z.array(z.object({ constituency, date, description: text, ...sourced })).default([]),
});

export const recordsSchema = z.object({
  version: z.literal(1),
  sources: z.array(source),
  bills: z.array(z.object({
    id, title: text, summary: text,
    stages: z.array(z.object({ status: z.enum(['draft', 'submitted', 'under_discussion', 'adopted', 'rejected', 'withdrawn']), label: text, date, description: text.optional(), ...sourced })).min(1),
    participants: z.array(z.object({ name: text, memberId: id.optional(), role: z.enum(['sponsor', 'submitter', 'recipient']), label: text, date: date.optional(), submissionSourceId: id.optional(), declarationSourceId: id.optional(), ...sourced })),
    texts: z.array(description), declarationGap: text.optional(),
  })),
  sittings: z.array(z.object({ id, date, label: text, session: id, sessionLabel: text.optional(), coverage: z.enum(['partial', 'complete']), eligible: z.number().int().nonnegative(), ...sourced })),
  attendance: z.array(z.object({
    sittingId: id, memberId: id, label: text, status: z.enum(['present', 'late', 'assignment', 'excused', 'absent']), ...sourced,
  })),
  votes: z.array(z.object({
    id, billId: id, sittingId: id, title: text, label: text, outcome: text, ...sourced,
    choices: z.array(z.object({ memberId: id, label: text, ...sourced })),
  })),
  declarations: z.array(z.object({
    memberId: id, year: z.number().int().min(1992).max(2100), filingDate: date.optional(), ...sourced,
    items: z.array(z.object({ label: text, amount: z.number().nonnegative(), unit: text, currency: text })).optional(),
  })),
});

export function validateFixtures(rosterInput, recordsInput) {
  const roster = rosterSchema.parse(rosterInput);
  const records = recordsSchema.parse(recordsInput);
  const sources = [...roster.sources, ...records.sources];
  const errors = [];

  function unique(values, label) {
    const set = new Set(values);
    if (set.size !== values.length) errors.push(`Duplicate ${label}`);
    return set;
  }

  function reference(set, value, label) {
    if (!set.has(value)) errors.push(`Unknown ${label}: ${value}`);
  }

  const sourceIds = unique(sources.map(row => row.id), 'source ID');
  const memberIds = unique(roster.members.map(row => row.id), 'person ID');
  const seatIds = unique(roster.constituencies.map(row => row.id), 'constituency ID');
  const partyIds = unique(roster.parties.map(row => row.id), 'party ID');
  const billIds = unique(records.bills.map(row => row.id), 'bill ID');
  const sittingIds = unique(records.sittings.map(row => row.id), 'sitting ID');
  unique(roster.members.map(row => row.slug), 'profile slug');
  unique(roster.places.map(row => row.id), 'place ID');
  unique(records.votes.map(row => row.id), 'vote ID');
  unique(records.attendance.map(row => `${row.sittingId}/${row.memberId}`), 'attendance observation');
  unique(records.declarations.map(row => `${row.memberId}/${row.year}`), 'declaration year for member');

  function checkSources(value) {
    if (value === null || typeof value !== 'object') return;
    for (const [key, item] of Object.entries(value)) {
      if (/sourceId$/i.test(key)) reference(sourceIds, item, key);
      else checkSources(item);
    }
  }

  checkSources(roster);
  checkSources(records);
  if (seatIds.size !== 13 || roster.constituencies.reduce((sum, row) => sum + row.seats, 0) !== 78) {
    errors.push('Constituency boundary table must cover 13 constituencies and 78 seats');
  }
  for (const place of roster.places) reference(seatIds, place.constituency, 'place constituency');
  for (const person of roster.members) {
    reference(partyIds, person.partyId, 'election party');
    if (person.mandate === 'district') reference(seatIds, person.constituency, 'mandate constituency');
    else if (person.constituency !== null) errors.push(`Party-list mandate has constituency: ${person.id}`);
    for (const role of person.roles ?? []) {
      if (role.start > role.asOf || (role.end && role.end < role.start)) errors.push(`Invalid role dates: ${person.id}`);
    }
  }
  for (const bill of records.bills) {
    for (const person of bill.participants) {
      if (person.memberId) reference(memberIds, person.memberId, 'bill participant');
    }
  }
  for (const row of records.attendance) {
    reference(sittingIds, row.sittingId, 'attendance sitting');
    reference(memberIds, row.memberId, 'attendance member');
  }
  for (const row of records.votes) {
    reference(billIds, row.billId, 'vote bill');
    reference(sittingIds, row.sittingId, 'vote sitting');
    unique(row.choices.map(choice => choice.memberId), `member vote in ${row.id}`);
    for (const choice of row.choices) reference(memberIds, choice.memberId, 'voting member');
  }
  for (const row of records.declarations) reference(memberIds, row.memberId, 'declaring member');
  if (errors.length) throw new Error(errors.join('\n'));
  return { roster, records, sources };
}
