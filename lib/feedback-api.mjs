import roster from '../data/roster.v1.json' with { type: 'json' };
import topics from '../data/feedback-topics.json' with { type: 'json' };

const members = new Set(roster.members.map(member => member.id));
const choices = new Set(topics.map(topic => topic.id));
const headers = { 'Cache-Control': 'no-store' };
const reply = (body, status = 200) => Response.json(body, { status, headers });

export async function feedbackApi(request, db) {
  const { pathname, origin } = new URL(request.url);
  const member = pathname.split('/')[3];
  if (pathname !== '/api/feedback' && (!members.has(member) || pathname !== `/api/feedback/${member}`)) return reply({}, 404);
  try {
    if (request.method === 'GET') {
      const query = member
        ? db.prepare('SELECT member, topic, COUNT(*) AS total FROM member_feedback WHERE member = ? GROUP BY member, topic').bind(member)
        : db.prepare('SELECT member, topic, COUNT(*) AS total FROM member_feedback GROUP BY member, topic');
      const { results } = await query.all();
      return reply({ rows: results });
    }
    if (request.method !== 'PUT' || !member) return reply({}, 405);
    if (request.headers.get('origin') && request.headers.get('origin') !== origin) return reply({}, 403);
    if (!request.headers.get('content-type')?.startsWith('application/json')) return reply({}, 415);
    const { topic, token } = await request.json().catch(() => ({})) ?? {};
    if (!choices.has(topic) || typeof token !== 'string' || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(token)) return reply({}, 400);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(member + ':' + token));
    const voter = Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, '0')).join('');
    await db.prepare('INSERT INTO member_feedback (member, voter, topic) VALUES (?, ?, ?) ON CONFLICT (member, voter) DO UPDATE SET topic = excluded.topic')
      .bind(member, voter, topic).run();
    const { results } = await db.prepare('SELECT member, topic, COUNT(*) AS total FROM member_feedback WHERE member = ? GROUP BY member, topic').bind(member).all();
    return reply({ rows: results });
  } catch {
    return reply({ error: 'Саналын бүртгэл түр холбогдохгүй байна.' }, 503);
  }
}
