import { useState } from 'react';
import { addItem, itemFrom, uid, type BonusKey, type Character, type Coins, type Item } from '../rules/character';
import { signed, type Derived } from '../rules/engine';
import { ARMOR, damageTypes, GEAR, getArmor, getGear, getWeapon, PROPERTIES, WEAPONS } from '../rules/equipment';
import { ABILITIES, type Ability } from '../rules/types';
import { ABILITY_NAMES } from '../rules/skills';
import { Btn, Dialog, Field, Fold, Panel, Pick, say, Select, Stepper, Toggle } from '../ui/kit';
import { Rich, x } from '../ui/explain';
import type { Edit } from './Builder';
import { Columns } from './Sheet';

interface Props { c: Character; d: Derived; edit: Edit }
const COINS: [keyof Coins, string][] = [['gp', 'Gold'], ['sp', 'Silver'], ['cp', 'Copper'], ['ep', 'Electrum'], ['pp', 'Platinum']];
const BONUSES: [BonusKey, string][] = [['ac', 'Armour Class'], ['saves', 'All saving throws'], ['hit', 'Attack rolls'], ['damage', 'Weapon damage'], ['dc', 'Spell attacks and spell save DC'], ['init', 'Initiative'], ['speed', 'Speed']];
const armorLine = (id: string) => { const a = getArmor(id); return a ? `${a.type === 'Shield' ? `Shield. Adds ${a.base} to Armour Class` : `${a.type} armour. Armour Class ${a.base}${a.maxDex ? ` + Dexterity${a.maxDex < 9 ? `, no more than ${a.maxDex}` : ''}` : ''}`}.${a.str ? ` Needs Strength ${a.str}.` : ''}${a.stealth ? ' Disadvantage on Stealth.' : ''}${a.note ? ` ${a.note}` : ''}` : ''; };
const weaponLine = (id: string) => { const w = getWeapon(id); return w ? `${w.group} weapon. ${w.dice === '0' ? 'No damage' : `${w.dice}${w.versatile ? ` (${w.versatile} with two hands)` : ''} ${w.type.toLowerCase()}`}.${w.range ? ` Range ${w.range[0]}/${w.range[1]} feet.` : ''}${w.note ? ` ${w.note}` : ''}` : ''; };
export const PropTags = ({ props }: { props: string[] }) => <>{props.map((p) => <span key={p} className="tag" {...x(`prop:${p}`, { title: p, what: PROPERTIES[p] ?? PROPERTIES[p.split(' ')[0]] ?? 'Ask your GM about this property.' })}>{p}</span>)}</>;

export function Gear({ c, d, edit }: Props) {
  const [adding, setAdding] = useState(false);
  const put = (id: string, patch: Partial<Item>, tag?: string) => edit({ items: c.items.map((i) => (i.uid === id ? { ...i, ...patch } : i)) }, tag);
  const drop = (i: Item) => { const at = c.items.indexOf(i); edit({ items: c.items.filter((q) => q !== i) }); say(`${i.name || 'The item'} is removed.`, () => edit((_) => ({ ...c, items: [...c.items.slice(0, at), i, ...c.items.slice(at + 1)] }))); };
  const fight = c.items.filter((i) => i.kind !== 'gear'), gear = c.items.filter((i) => i.kind === 'gear');
  const row = (i: Item) => {
    const w = i.ref ? getWeapon(i.ref) : undefined, line = i.ref ? weaponLine(i.ref) || armorLine(i.ref) || getGear(i.ref)?.text || '' : i.dice ? `${i.dice} ${(i.type ?? '').toLowerCase()} damage` : '';
    const contents = i.ref ? getGear(i.ref)?.contains : undefined;
    return (
      <Fold key={i.uid} title={<span className="fold-title"><b>{i.name || 'My item'}{i.bonus > 0 ? ` +${i.bonus}` : ''}</b>{i.qty !== 1 && <span className="tag">You have {i.qty}</span>}</span>}
        side={i.kind === 'gear' ? undefined : <Toggle on={i.on} set={(on) => put(i.uid, { on })}><span className="sr">{i.name}: </span>{i.kind === 'weapon' ? 'Ready' : getArmor(i.ref ?? '')?.type === 'Shield' ? 'Held' : 'Worn'}</Toggle>}>
        {line && <p><Rich text={line} /></p>}
        {w && w.props.length > 0 && <p className="tags"><PropTags props={w.props} /></p>}
        {contents && <p>Inside: {contents.join(', ')}.</p>}
        <Stepper label="How many" value={i.qty} set={(qty) => put(i.uid, { qty }, `qty-${i.uid}`)} min={0} by={[1, 5]} />
        {i.kind !== 'gear' && <Stepper label="Magic bonus" value={i.bonus} set={(bonus) => put(i.uid, { bonus }, `bonus-${i.uid}`)} min={-5} max={10} />}
        {!i.ref && <OwnItem i={i} put={(p) => put(i.uid, p, `own-${i.uid}`)} />}
        <Field label="Note" value={i.note} set={(note) => put(i.uid, { note }, `note-${i.uid}`)} />
        <Btn onClick={() => drop(i)}>Remove {i.name || 'this item'}</Btn>
      </Fold>
    );
  };
  return (
    <>
      <Columns side="left"><>
      <Panel title="Weapons and armour" k="ac" tip="Turn on “Ready” for each weapon that you want in your list of attacks. Turn on “Worn” or “Held” for armour and shields, because they change your Armour Class." action={<Btn glyph="add" onClick={() => setAdding(true)}>Add an item</Btn>}>
        {fight.length ? fight.map(row) : <p>You have no weapons or armour yet.</p>}
      </Panel>
      <Panel title="Other things" tip="Choose an item to change the number or to read what it does.">
        {gear.length ? gear.map(row) : <p>Your pack is empty.</p>}
        <p className="soft" {...x('carry', { title: 'What you can carry', what: 'You can carry your Strength score times 15 in pounds.', how: 'The sheet adds the weight of your items. Many groups ignore this rule in a one-shot game.' })}>You carry {d.weight} of {d.capacity} pounds.</p>
      </Panel></><>
      <Panel title="Coins"><div className="coins">{COINS.map(([k, name]) => <Stepper key={k} label={name} value={c.coins[k]} set={(n) => edit({ coins: { ...c.coins, [k]: n } }, `coin-${k}`)} min={0} max={9999999} purse />)}</div>
        <p className="soft">Choose an amount to add coins or to take them away. 1 gold is worth 10 silver. 1 silver is worth 10 copper. 1 electrum is worth 5 silver. 1 platinum is worth 10 gold.</p></Panel>
      <Panel title="Extra bonuses" className="screen-only" tip="Use these when a spell, a magic item or your GM gives you a bonus. Put the number back to 0 when the effect ends.">
        <div className="coins">{BONUSES.map(([k, name]) => { const v = c.bonus[k] ?? 0; return <Stepper key={k} label={name} value={v} show={v ? signed(v) : '0'} set={(n) => { const { [k]: _old, ...rest } = c.bonus; edit({ bonus: n ? { ...rest, [k]: n } : rest }, `plus-${k}`); }} min={-50} max={k === 'speed' ? 200 : 50} by={k === 'speed' ? [5] : [1]} />; })}</div>
      </Panel></></Columns>
      {adding && <AddItem close={() => setAdding(false)} add={(i) => { edit({ items: addItem(c.items, i) }); say(`${i.name || 'Your item'} is in your pack.`); }} />}
    </>
  );
}
function OwnItem({ i, put }: { i: Item; put: (p: Partial<Item>) => void }) {
  const [, n = '1', s = '6'] = i.dice?.match(/^(\d*)d(\d+)/) ?? [];
  return (
    <>
      <Field label="Name" value={i.name} set={(name) => put({ name })} />
      {i.kind === 'weapon' && <>
        <div className="grid two">
          <Stepper label="Number of damage dice" value={Number(n || 1)} set={(k) => put({ dice: `${k}d${s}` })} min={1} max={10} />
          <Select label="Size of the dice" value={s} set={(k) => put({ dice: `${n || 1}d${k}` })} options={['4', '6', '8', '10', '12'].map((k) => ({ value: k, label: `d${k}` }))} />
          <Select label="Damage type" value={i.type ?? 'Bludgeoning'} set={(type) => put({ type })} options={damageTypes.map((t) => ({ value: t, label: t }))} />
          <Select label="Ability to attack with" value={i.ability ?? ''} set={(a) => put({ ability: (a || undefined) as Ability })} options={[{ value: '', label: 'The usual one' }, ...ABILITIES.map((a) => ({ value: a, label: ABILITY_NAMES[a] }))]} />
        </div>
        <Toggle on={!!i.ranged} set={(ranged) => put({ ranged: ranged || undefined })}>This is a ranged weapon</Toggle>
      </>}
      <Stepper label="Weight of one, in pounds" value={i.weight} set={(weight) => put({ weight })} min={0} by={[1, 5]} />
    </>
  );
}
function AddItem({ close, add }: { close: () => void; add: (i: Item) => void }) {
  const [kind, setKind] = useState<'weapon' | 'armor' | 'gear' | 'own'>('weapon');
  const [find, setFind] = useState('');
  const has = (n: string) => !find.trim() || n.toLowerCase().includes(find.trim().toLowerCase());
  const own = (k: Item['kind'], name: string): Item => ({ uid: uid(), kind: k, name, qty: 1, weight: 0, note: '', on: k !== 'gear', bonus: 0, ...(k === 'weapon' ? { dice: '1d6', type: 'Bludgeoning' } : {}) });
  const list = kind === 'weapon' ? WEAPONS.map((w) => ({ id: w.id, name: w.name, group: { Simple: 'Simple weapons', Martial: 'Martial weapons', Racial: 'Racial weapons', Exotic: 'Exotic weapons', Firearm: 'Firearms' }[w.group], line: weaponLine(w.id) }))
    : kind === 'armor' ? ARMOR.map((a) => ({ id: a.id, name: a.name, group: a.type === 'Shield' ? 'Shields' : `${a.type} armour`, line: armorLine(a.id) }))
      : GEAR.map((g) => ({ id: g.id, name: g.name, group: g.contains ? 'Packs' : 'Gear', line: g.text ?? '' }));
  const shown = list.filter((i) => has(i.name));
  return (
    <Dialog wide title="Add an item" close={close}>
      <Pick label="What do you want to add?" value={kind} set={setKind} options={[{ value: 'weapon', label: 'Weapon' }, { value: 'armor', label: 'Armour' }, { value: 'gear', label: 'Gear' }, { value: 'own', label: 'My own item' }]} />
      {kind === 'own' ? (
        <div className="stack"><p>Choose the kind of item. Then open it in the list to write its name and details.</p>
          <Btn onClick={() => { add(own('weapon', 'My weapon')); close(); }}>A weapon of my own</Btn><Btn onClick={() => { add(own('armor', 'My armour bonus')); close(); }}>Something that raises my Armour Class</Btn><Btn onClick={() => { add(own('gear', 'My item')); close(); }}>Another thing</Btn></div>
      ) : (
        <><Field label="Find by name" value={find} set={setFind} />
          {[...new Set(shown.map((i) => i.group))].map((g) => <div key={g}><h3>{g}</h3><ul className="add-list">{shown.filter((i) => i.group === g).map((i) => <li key={i.id}><div><b>{i.name}</b><span className="soft">{i.line}</span></div><Btn onClick={() => add(itemFrom(i.id, kind !== 'gear'))} aria-label={`Add ${i.name}`}>Add</Btn></li>)}</ul></div>)}
          {!shown.length && <p>Nothing matches. Choose “My own item” to write it yourself.</p>}</>
      )}
    </Dialog>
  );
}
