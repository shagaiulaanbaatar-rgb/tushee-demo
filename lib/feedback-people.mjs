import roster from '../data/roster.v1.json' with { type: 'json' };
import elected from '../data/ranking-roster.json' with { type: 'json' };

// Anyone with an existing ballot retains the original member ID across both directories.
const profileBySlug = new Map(roster.members.map(member => [member.slug, member]));
const rankedSlugs = new Set(elected.map(member => member.slug).filter(Boolean));
const combined = [
  ...elected.map(row => {
    const profile = profileBySlug.get(row.slug);
    return { ...row, id: profile?.id ?? 'cv-' + row.id, aliases: profile?.aliases ?? [] };
  }),
  ...roster.members.filter(row => !rankedSlugs.has(row.slug)).map(row => ({
    ...row, portrait: row.portrait?.src, aliases: row.aliases ?? [],
  })),
];

export const feedbackPeople = combined.map(row => {
  const district = row.constituency ? `${row.constituency}-р тойрог` : 'Намын жагсаалт';
  const locations = roster.places.filter(place => place.constituency === row.constituency);
  return {
    id: row.id, name: row.name.trim().replace(/\s+/g, ' '), shortName: row.shortName, portrait: row.portrait ?? '',
    district, party: roster.parties.find(party => party.id === row.partyId).name,
    aliases: [...row.aliases, district, ...locations.map(place => place.name)],
  };
}).sort((a, b) => a.shortName.localeCompare(b.shortName, 'mn') || a.name.localeCompare(b.name, 'mn'));
