import { bills, members, normalize, places } from '@/lib/data';

export type SearchKind = 'place' | 'member' | 'bill';

const entries = [
  ...places.map(place => ({
    kind: 'place' as const, href: `/districts/${place.id}/`, title: place.name,
    detail: `${place.constituency}-р тойрог`, terms: place.aliases,
  })),
  ...members.map(member => ({
    kind: 'member' as const, href: `/members/${member.slug}/`, title: member.shortName,
    detail: member.name, terms: member.aliases,
  })),
  ...bills.map(bill => ({
    kind: 'bill' as const, href: `/bills/${bill.id}/`, title: bill.title,
    detail: bill.summary, terms: bill.title.toLowerCase().includes('төсв') ? ['төсөв', 'улсын төсөв'] : [],
  })),
].map(({ terms, ...entry }) => ({
  ...entry,
  index: [entry.title, entry.detail, ...terms].map(normalize),
}));

export function searchSite(query: string, kind: SearchKind, limit = 5) {
  const term = normalize(query);
  if (!term) return [];
  const matches = entries.filter(entry => entry.kind === kind && entry.index.some(value => value.includes(term)));
  return [...matches.filter(entry => entry.index.includes(term)), ...matches.filter(entry => !entry.index.includes(term))].slice(0, limit);
}
