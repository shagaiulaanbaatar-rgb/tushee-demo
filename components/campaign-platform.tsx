import input from '@/data/programs.v1.json';
import { partyFor, type Member } from '@/lib/data';
import { platformFor, programsSchema } from '@/lib/schema.mjs';

const { programs } = programsSchema.parse(input);

export function CampaignPlatform({ member }: { member: Member }) {
  const platform = platformFor(programs, member);
  const nomination = partyFor(member);
  return <section className="campaign-platform" id="platform" aria-labelledby="campaign-title">
    <p className="eyebrow">2024 оны сонгууль</p>
    <h2 id="campaign-title">Мөрийн хөтөлбөр</h2>
    {platform ? <>
      <p className="campaign-scope">{platform.scope === 'party' ? `Нэр дэвшүүлсэн намын хөтөлбөр · ${nomination.name}` : 'Гишүүний сонгуулийн хөтөлбөр'}</p>
      <h3><a href={platform.source.url} target="_blank" rel="noreferrer">{platform.title}<span className="sr-only"> (шинэ таб)</span></a></h3>
      <ul className="campaign-priorities">
        {platform.priorities.map(item => <li key={item.title}><h4>{item.title}</h4><p>{item.summary}</p></li>)}
      </ul>
    </> : <p className="muted">Мөрийн хөтөлбөрийн мэдээлэл цуглуулаагүй.</p>}
  </section>;
}
