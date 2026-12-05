// Profile IDs and portraits are paired in Parliament's member directory.
const directoryEntries = [
  { name: 'С.Цэнгүүн', slug: 'tsenguun', profileId: 385 },
  { name: 'Ч.Анар', slug: 'anar', profileId: 312 },
  { name: 'Г.Лувсанжамц', slug: 'luvsanjamts', profileId: 348 },
  { name: 'Б.Мөнхсоёл', slug: 'munkhsoyol', profileId: 354 },
  { name: 'Г.Хосбаяр', slug: 'khosbayar', profileId: 382 },
  { name: 'Ц.Баатархүү', slug: 'baatarkhuu', profileId: 315 },
  { name: 'О.Батнайрамдал', slug: 'batnairamdal', profileId: 320 },
  { name: 'П.Наранбаяр', slug: 'naranbayar', profileId: 359 },
  { name: 'Ж.Бат-Эрдэнэ', slug: 'bat-erdene', profileId: 222 },
]

export const participantPortraits = directoryEntries.map(({ name, slug, profileId }) => ({
  name,
  src: `/images/portraits/${slug}.webp`,
  profile: `https://old.parliament.mn/cv/${profileId}/`,
}))

export function participantPortrait(name: string) {
  return participantPortraits.find((entry) => entry.name === name)
}
