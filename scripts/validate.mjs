import { readFileSync, existsSync } from 'node:fs';
import { validateFixtures } from '../lib/schema.mjs';

const readFixture = name => JSON.parse(readFileSync(new URL(`../data/${name}.v1.json`, import.meta.url), 'utf8'));
const { roster, records, sources } = validateFixtures(readFixture('roster'), readFixture('records'));

for (const member of roster.members) {
  if (member.portrait && !existsSync(new URL(`../public${member.portrait.src}`, import.meta.url))) {
    throw new Error(`Missing local portrait for ${member.id}`);
  }
}

console.log(`Validated ${roster.members.length} members, ${roster.places.length} places, ${records.bills.length} bills, ${sources.length} sources.`);
