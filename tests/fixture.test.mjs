import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { normalize, normalizeAmount } from '../lib/format.mjs';
import { validateFixtures } from '../lib/schema.mjs';

const load = name => JSON.parse(readFileSync(new URL(`../data/${name}.v1.json`, import.meta.url), 'utf8'));
const rosterInput = load('roster');
const recordsInput = load('records');
const { roster, records } = validateFixtures(rosterInput, recordsInput);

test('similar place names resolve to their specific constituencies', () => {
  const mappings = Object.fromEntries(roster.places.map(place => [place.id, place.constituency]));
  assert.deepEqual([mappings['sukhbaatar-aimag'], mappings['sukhbaatar-district'], mappings.chingeltei, mappings.bayanzurkh], [6, 10, 10, 8]);
  assert.equal(roster.members.filter(member => member.mandate === 'district' && member.constituency === 10).length, 6);
});

test('name index handles Mongolian punctuation and Latin variant spellings', () => {
  const tsenguun = roster.members.find(member => member.id === 'mp-010');
  const names = [tsenguun.shortName, tsenguun.name, ...tsenguun.aliases].map(normalize);
  for (const value of ['с. Цэнгүүн', 'Tsenguun', 'Tsengüün']) assert.ok(names.some(name => name.includes(normalize(value))));
  assert.notEqual(normalize('Цэнгүүн'), normalize('Цэнгуун'));
});

test('appointments retain historical cutoff and independent evidence', () => {
  const uchral = roster.members.find(member => member.id === 'mp-007');
  assert.equal(uchral.constituency, 10);
  assert.ok(uchral.roles.some(role => role.start === '2025-11-20' && role.end === '2026-03-30' && role.endSourceId));
  assert.ok(uchral.roles.some(role => role.start === '2026-03-30' && role.asOfSourceId));
});

test('budget questions, official assignment and named votes are independent observations', () => {
  const vote = records.votes.find(row => row.id === 'vote-state-budget-2026-final');
  const amendment = records.bills.find(row => row.id === 'bill-budget-transparency-2026');
  assert.notEqual(vote.billId, amendment.id);
  assert.ok(!amendment.stages.some(stage => stage.status === 'adopted'));
  assert.equal(amendment.participants.find(row => row.memberId === 'mp-005').role, 'recipient');
  assert.equal(records.attendance.find(row => row.sittingId === vote.sittingId && row.memberId === 'mp-010').label, 'Томилолттой');
  assert.match(vote.choices.find(row => row.memberId === 'mp-010').label, /оролцоогүй/i);
  assert.match(vote.choices.find(row => row.memberId === 'mp-001').label, /дэмж/i);
});

test('validator rejects orphan sources, duplicate votes, and invalid mandate geography', () => {
  const orphan = structuredClone(rosterInput);
  orphan.members[0].sourceId = 'missing-source';
  assert.throws(() => validateFixtures(orphan, recordsInput), /Unknown sourceId/);
  const duplicate = structuredClone(recordsInput);
  duplicate.votes[0].choices.push(duplicate.votes[0].choices[0]);
  assert.throws(() => validateFixtures(rosterInput, duplicate), /Duplicate member vote/);
  const invalid = structuredClone(rosterInput);
  invalid.members.find(member => member.mandate === 'list').constituency = 10;
  assert.throws(() => validateFixtures(invalid, recordsInput), /Party-list mandate has constituency/);
});

test('reported thousands are converted exactly once and missing amounts stay missing', () => {
  assert.equal(normalizeAmount(120.5, 'мянган төгрөг', 'MNT'), 120_500);
  assert.equal(normalizeAmount(120_500, 'төгрөг', 'MNT'), 120_500);
  assert.ok(records.declarations.every(record => record.items?.every(item => item.amount !== null) ?? true));
});
