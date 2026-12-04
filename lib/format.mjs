export function normalize(value) {
  return value.normalize('NFD').toLowerCase().replace(/(\p{Script=Latin})\p{M}+/gu, '$1')
    .replace(/[\p{P}\p{Z}\s]+/gu, '').normalize('NFC');
}

export function formatDate(value) {
  const [year, month, day] = value.split('-').map(Number);
  if (!month) return `${year} он`;
  if (!day) return `${year} оны ${month}-р сар`;
  return `${year} оны ${month}-р сарын ${day}`;
}

export function normalizeAmount(amount, unit, currency) {
  const thousands = currency === 'MNT' && ['мянган төгрөг', 'мян. төгрөг', 'мян.₮'].includes(unit.toLowerCase());
  return thousands ? Math.round(amount * 1000 * 100) / 100 : amount;
}
