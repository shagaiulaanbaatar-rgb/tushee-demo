import roster from '@/data/ranking-roster.json';
import { places } from './data';

export type AreaKind = 'district' | 'aimag';
export const quarters = [
  { id: '2026-Q3', label: '2026 оны III улирал', dates: '7–9 сар' },
  { id: '2026-Q2', label: '2026 оны II улирал', dates: '4–6 сар' },
  { id: '2026-Q1', label: '2026 оны I улирал', dates: '1–3 сар' },
  { id: '2025-Q4', label: '2025 оны IV улирал', dates: '10–12 сар' },
] as const;

export const criteria = [
  { title: 'Хууль, тогтоолын санаачилга', max: 30, rule: 'Улиралд өргөн барьсан төсөл бүрд 3 оноо, батлагдсан төсөл бүрд дахин 3 оноо өгнө.' },
  { title: 'Орон нутагт хийсэн ажил', max: 25, rule: 'Төсөв нь шийдэгдсэн ажилд 2, ашиглалтад орсон ажилд 4, шийдвэрлэсэн хүсэлтэд 1 оноо өгнө. Хамтарсан тойргийн нэгдсэн дүнд нутаг бүрийн оноог дундажлана.' },
  { title: 'Хурлын ирц ба сахилга бат', max: 20, rule: 'Чуулган болон байнгын хорооны нийт хуралдааны ирцийн хувийг 18 оноонд шилжүүлнэ. Бүх хуралд оролцсон бол 2 оноо нэмнэ.' },
  { title: 'Хэлэлцүүлэг ба асуулга', max: 15, rule: 'Чуулганд үг хэлсэн удаа бүрд 1, орон нутгийн асуудлаар тавьсан асуулга бүрд 2 оноо өгнө.' },
  { title: 'Иргэдийн улирлын үнэлгээ', max: 10, rule: 'Тухайн нутагт баталгаажсан иргэдийн улирлын эерэг үнэлгээний хувийг 10 оноонд шилжүүлнэ. Демод саналын тоо, эерэг хариуг загварчилсан.' },
] as const;

// Stable draws keep the same member, quarter and measure comparable across filters.
function draw(key: string, min: number, max: number) {
  let hash = 2166136261;
  for (const char of key) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  return min + ((hash ^ (hash >>> 13)) >>> 0) % (max - min + 1);
}

const tenth = (value: number) => Math.round(value * 10) / 10;

export function rankQuarter(quarter: string, kind: AreaKind, placeId = '') {
  const scope = places.filter(p => p.type === kind && (!placeId || p.id === placeId));
  return roster.flatMap(member => {
    const areas = scope.filter(p => p.constituency === member.constituency);
    if (!areas.length) return [];
    const sample = (key: string, low: number, high: number) => draw(`${quarter}/${member.id}/${key}`, low, high);
    const submitted = sample('submitted', 2, 6);
    const passed = sample('passed', 0, submitted);
    const meetings = 24;
    const attended = sample('attended', 17, meetings);
    const speeches = sample('speeches', 2, 9);
    const inquiries = sample('inquiries', 1, 5);
    let regionalPoints = 0, completed = 0, positive = 0, votes = 0;
    for (const area of areas) {
      const projects = sample(area.id + '/projects', 0, 4);
      const budgeted = sample(area.id + '/budgets', 0, 4);
      const resolved = sample(area.id + '/requests', 2, 12);
      regionalPoints += Math.min(25, budgeted * 2 + projects * 4 + resolved);
      completed += projects;
      const ballots = sample(area.id + '/ballots', 50, 400);
      votes += ballots;
      positive += sample(area.id + '/positive', Math.round(ballots * .48), ballots);
    }
    const attendance = tenth(100 * attended / meetings);
    const points = [
      Math.min(30, 3 * (submitted + passed)),
      tenth(regionalPoints / areas.length),
      tenth(18 * attended / meetings + (attended === meetings ? 2 : 0)),
      Math.min(15, speeches + 2 * inquiries),
      tenth(10 * positive / votes),
    ];
    const total = tenth(points.reduce((sum, value) => sum + value, 0));
    return [{ member, points, total, attendance, completed, passed, areas }];
  }).sort((a, b) => b.total - a.total || b.points[0] - a.points[0] || a.member.name.localeCompare(b.member.name, 'mn'));
}

export type Standing = ReturnType<typeof rankQuarter>[number];
