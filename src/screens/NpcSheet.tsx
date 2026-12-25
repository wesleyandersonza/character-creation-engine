import { useState } from 'react';
import { go } from '../app/route';
import { copyOf, save, undo } from '../app/store';
import type { Npc } from '../rules/character';
import { modOf, signed } from '../rules/engine';
import { npcDamage, npcHeal } from '../rules/play';
import { ABILITIES } from '../rules/types';
import { ABILITY_NAMES, ABILITY_TEXT, SKILLS } from '../rules/skills';
import type { NpcAction } from '../rules/creatures';
import { Btn, Deeds, Dialog, Field, Glyph, NumberPad, Panel, rollCheck, rollDamage, say } from '../ui/kit';
import { openExplanation, Rich, x } from '../ui/explain';
import { Banner, Columns, ConditionList, Emblem, HitPointBox, Nums } from './Sheet';
import { styleOf } from '../theme';
import { kindOf } from '../rules/kinds';
import { PdfDialog } from './Pdf';
import { Share } from './Share';

const nice = (s: string) => s.replace(/([+-])(\d+)$/, (_, q, n) => ` ${q === '-' ? '−' : '+'} ${n}`);
export function NpcSheet({ n }: { n: Npc }) {
  const [pad, setPad] = useState(false), [share, setShare] = useState(false), [pdf, setPdf] = useState(false);
  const { cls, sub } = styleOf(n), kind = kindOf(n.type);
  const put = (p: Partial<Npc>, tag?: string) => save({ ...n, ...p }, tag);
  const name = n.name || 'No name yet';
  const act = (next: Npc, text: string) => { save(next); setPad(false); say(`${text} ${name} has ${next.hpNow} of ${next.hp} hit points.`, () => undo(n.id)); };
  const init = modOf(n.scores.dex);
  const passive = 10 + (n.skills.perception ?? modOf(n.scores.wis));
  const line = (t: string, v: string, k?: string) => v && <div {...(k ? x(k) : {})}><dt>{t}</dt><dd>{v}</dd></div>;
  const group = (kind: NpcAction['kind'], title: string) => {
    const list = n.actions.filter((a) => a.kind === kind);
    return list.length > 0 && (
      <Panel title={title} k={{ action: 'action', bonus: 'bonus-action', reaction: 'reaction', special: 'special' }[kind]}>
        <ul className="attacks">{list.map((a, i) => (
          <li className="attack" key={a.name + i}><div className="attack-name"><b>{a.name}</b><p><Rich text={a.text} /></p></div>
            {(a.hit !== undefined || a.dice) && <div className="row tight attack-go">
              {a.hit !== undefined && <Btn look="main" glyph="dice" onClick={() => rollCheck(`${name}, ${a.name}: to hit`, a.hit!, { damage: a.dice ? [{ label: a.name, text: a.dice, type: a.type }] : [] })} {...x('attack')} aria-label={`${a.name}: to hit ${signed(a.hit)}`}>To hit {signed(a.hit)}</Btn>}
              {a.dice && <Btn look="act" glyph="dice" onClick={() => rollDamage(`${name}, ${a.name}${a.type ? `, ${a.type} damage` : ''}`, a.dice!, false, a.type)} {...x('damage')} aria-label={`${a.name}: Damage ${nice(a.dice)}${a.type ? ` ${a.type}` : ''}`}>Damage {nice(a.dice)}{a.type ? ` ${a.type}` : ''}</Btn>}
            </div>}</li>))}</ul>
      </Panel>
    );
  };
  return (
    <div className="sheet npc">
      <Banner cls={cls} sub={sub} kind={kind.id} about={x(`kind-${kind.id}`, { title: kind.name, what: `${kind.text} Some spells and features work only on certain kinds of creatures.`, how: 'The picture on the sheet shows the kind. Choose “Edit” to change it.', see: ['creature'] })} portrait={n.portrait} name={name} lines={[n.role, `${n.size} ${n.type.toLowerCase()}${n.faction ? `. ${n.faction}` : ''}.${n.cr ? ` Challenge ${n.cr}.` : ''}`]}>
        <Deeds list={[
          { label: 'Edit', glyph: 'edit', run: () => go(`npc/${n.id}/edit`), first: true },
          { label: 'Make another one', glyph: 'copy', first: true, run: () => { const c = { ...copyOf(n), hpNow: n.hp, tempHp: 0, conditions: [] }; const m = n.name.match(/^(.*?)(?: (\d+))?$/)!; c.name = `${m[1]} ${Number(m[2] ?? 1) + 1}`; save(c); go(`npc/${c.id}`); say(`You made ${c.name}. It has full hit points.`); } },
          { label: 'Share', glyph: 'share', run: () => setShare(true) }, { label: 'Export PDF', glyph: 'print', run: () => setPdf(true) },
        ]} />
      </Banner>
      <section className="vitals" aria-label="Main numbers">
        <button type="button" className="plain-btn" onClick={() => openExplanation('ac')} {...x('ac')}><Emblem cls={cls} label="Armour Class" big>{n.ac}</Emblem></button>
        <HitPointBox now={n.hpNow} max={n.hp} temp={n.tempHp} open={() => setPad(true)} />
        <Nums>
          <button key="i" type="button" className="btn num" onClick={() => rollCheck(`${name}: initiative`, init)} {...x('initiative')}><b>{signed(init)}</b> <span><Glyph name="dice" />Initiative</span></button>
          <button key="s" type="button" className="btn num" onClick={() => openExplanation('speed')} {...x('speed')}><b className="small-num">{n.speed || 'None'}</b> <span>Speed</span></button>
          <button key="w" type="button" className="btn num" onClick={() => openExplanation('passive-perception')} {...x('passive-perception')}><b>{passive}</b> <span>Passive Perception</span></button>
          {n.cr && <button key="c" type="button" className="btn num" onClick={() => openExplanation('cr')} {...x('cr')}><b>{n.cr}</b> <span>Challenge</span></button>}
        </Nums>
      </section>
      <Columns>
        <>
          {group('action', 'Actions')}{group('bonus', 'Bonus actions')}{group('reaction', 'Reactions')}{group('special', 'Special')}
          {n.traits.length > 0 && <Panel title="Traits">{n.traits.map((t, i) => <p key={t.name + i}><b>{t.name}.</b> <Rich text={t.text} /></p>)}</Panel>}
        </>
        <>
          <Panel title="Abilities" k="check" tip="Choose the first button for an ability check, or the second one for a saving throw.">
            <div className="npc-abil">{ABILITIES.map((a) => { const m = modOf(n.scores[a]), s = n.saves[a] ?? m; return (
              <div key={a} {...x(`ability:${a}`, { title: ABILITY_NAMES[a], what: ABILITY_TEXT[a], see: ['modifier', 'check', 'save'] })}><b>{ABILITY_NAMES[a]} {n.scores[a]}</b><Btn onClick={() => rollCheck(`${name}: ${ABILITY_NAMES[a]} check`, m)}>Check {signed(m)}</Btn><Btn onClick={() => rollCheck(`${name}: ${ABILITY_NAMES[a]} save`, s)}>Save {signed(s)}</Btn></div>); })}</div>
          </Panel>
          {Object.keys(n.skills).length > 0 && <Panel title="Skills" k="proficient"><div className="checks">{SKILLS.filter((s) => n.skills[s.id] !== undefined).map((s) => <button key={s.id} type="button" className="btn check" onClick={() => rollCheck(`${name}: ${s.name}`, n.skills[s.id])} {...x(`skillinfo:${s.id}`, { title: s.name, what: s.text })}><span>{s.name}</span><b>{signed(n.skills[s.id])}</b></button>)}</div></Panel>}
          <Panel title="Details"><dl className="facts wide">{line('Senses', n.senses)}{line('Languages', n.languages)}{line('Half damage from', n.resist, 'resistance')}{line('No damage from', n.immune)}{line('Double damage from', n.vulnerable)}{line('Hit point dice', n.hpDice ? nice(n.hpDice) : '')}{line('Source', n.source && n.page ? `${n.source}, page ${n.page}` : n.source)}</dl></Panel>
          <Panel title="Conditions"><ConditionList value={n.conditions} set={(conditions) => put({ conditions })} /></Panel>
          <Panel title="Notes"><Field area label="Notes for the GM" value={n.notes} set={(notes) => put({ notes }, 'notes')} hint="For example: what this person wants, knows or hides." /></Panel>
        </>
      </Columns>
      {pad && <Dialog title="Change hit points" close={() => setPad(false)}><p>{name} has <b>{n.hpNow} of {n.hp}</b> hit points{n.tempHp ? ` and ${n.tempHp} temporary` : ''}. Enter the amount, then choose what happened.</p>
        <NumberPad>{(v) => <><Btn look="bad" disabled={!v} onClick={() => { const q = npcDamage(n, v); act(q, `${name} takes ${v} damage.${q.hpNow === 0 ? ' It falls.' : ''}`); }}>Damage{v ? ` ${v}` : ''}</Btn><Btn look="good" disabled={!v} onClick={() => act(npcHeal(n, v), `${name} regains hit points.`)}>Heal{v ? ` ${v}` : ''}</Btn><Btn disabled={!v} onClick={() => act({ ...n, tempHp: Math.max(n.tempHp, v) }, `${name} has temporary hit points.`)}>Temporary{v ? ` ${v}` : ''}</Btn></>}</NumberPad>
        <Btn onClick={() => act({ ...n, hpNow: n.hp }, 'Everything is healed.')}>Heal everything</Btn></Dialog>}
      {pdf && <PdfDialog e={n} close={() => setPdf(false)} />}
      {share && <Share e={n} close={() => setShare(false)} />}
    </div>
  );
}
