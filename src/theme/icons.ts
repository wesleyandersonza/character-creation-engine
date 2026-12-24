/**
 * Icons drawn for this app. Every icon sits on a 64 by 64 grid.
 * "a" is the main colour and "b" is the second colour.
 */
type Draw = (a: string, b: string) => string;
const p = (d: string, fill: string, extra = '') => `<path d="${d}" fill="${fill}"${extra}/>`;
const l = (d: string, stroke: string, w: number, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const o = (x: number, y: number, r: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const ring = (x: number, y: number, r: number, stroke: string, w: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${stroke}" stroke-width="${w}"/>`;
const spin = (n: number, body: string, x = 32, y = 32, from = 0) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${from + (360 / n) * i} ${x} ${y})">${body}</g>`).join('');
const flip = (body: string) => `<g>${body}</g><g transform="translate(64 0) scale(-1 1)">${body}</g>`;

export const CLASS_ICONS: Record<string, Draw> = {
  // A leaf whose veins are antlers
  druid: (a, b) => p('M32 4C46 14 55 26 53 40C51 52 42 58 32 58C22 58 13 52 11 40C9 26 18 14 32 4Z', a)
    + l('M32 62V20M32 46C38 45 43 40 44 32M32 46C26 45 21 40 20 32M32 34C36 33 39 30 39 24M32 34C28 33 25 30 25 24M43 38L48 36M21 38L16 36', b, 3.4),
  // A drawn bow and an arrow
  hunter: (a, b) => l('M16 6C36 10 54 28 58 48', a, 6) + l('M16 6L58 48', a, 2) + l('M14 50L44 20', b, 4.4)
    + p('M50 14L49 27L37 15Z', b) + p('M6 48L16 38L20 44L26 48L16 58L14 50Z', b),
  // A star held in two rings
  mage: (a, b) => `<ellipse cx="32" cy="32" rx="29" ry="11" fill="none" stroke="${a}" stroke-width="3.4" transform="rotate(32 32 32)"/><ellipse cx="32" cy="32" rx="29" ry="11" fill="none" stroke="${a}" stroke-width="3.4" transform="rotate(-32 32 32)"/>`
    + p('M32 10L37 27L54 32L37 37L32 54L27 37L10 32L27 27Z', b) + o(57, 16, 3.4, a) + o(7, 48, 3.4, a),
  // A lotus
  monk: (a, b) => p('M32 8C40 18 42 30 32 46C22 30 24 18 32 8Z', b)
    + flip(p('M28 46C18 40 12 30 14 18C22 22 27 30 28 46Z', a) + p('M26 48C16 50 7 44 4 33C13 33 21 38 26 48Z', a))
    + l('M12 56C24 60 40 60 52 56', a, 4),
  // A war hammer in front of a rising sun
  paladin: (a, b) => spin(12, p('M30 3H34L32.8 13H31.2Z', b), 32, 26) + ring(32, 26, 15, b, 3)
    + p('M12 14H52L55 18V31L52 35H12L9 31V18Z', a) + p('M28.5 35H35.5V56L32 62L28.5 56Z', a) + p('M32 18L36 24.5L32 31L28 24.5Z', b),
  // Three candles
  priest: (a, b) => { const f = 'M0 -13C4 -7 5.4 -4 5.4 -1A5.4 5.4 0 0 1 -5.4 -1C-5.4 -4 -4 -7 0 -13Z'; const c = (x: number, y: number, h: number) => `<path d="${f}" fill="${b}" transform="translate(${x} ${y})"/>` + p(`M${x - 5} ${y + 7}H${x + 5}V${y + h}H${x - 5}Z`, a); return c(32, 14, 26) + c(12, 24, 20) + c(52, 24, 20) + p('M4 44H20L18 49H6ZM44 44H60L58 49H46ZM24 40H40L38 45H26Z', a) + l('M12 48C12 56 22 56 32 54C42 56 52 56 52 48M32 44V58', a, 4) + p('M20 58H44L48 63H16Z', a) + o(32, 53, 3.4, b); },
  // Two crossed daggers
  rogue: (a, b) => { const d = (c: string, h: string) => p('M32 2L37 9V37H27V9Z', c) + p('M20 37H44V42H20Z', h) + p('M29 42H35V54H29Z', c) + o(32, 57, 4, h); return `<g transform="rotate(40 32 32)">${d(a, b)}</g><g transform="rotate(-40 32 32)">${d(a, b)}</g>`; },
  // A carved totem
  shaman: (a, b) => p('M18 4H46L50 12V34H14V12Z', a) + p('M12 38H52V60H12Z', a) + p('M14 12L2 6V22L14 28ZM50 12L62 6V22L50 28Z', b)
    + p('M20 15L29 18V23H20ZM44 15L35 18V23H44Z', b) + p('M22 28H42L38 32H26Z', b) + p('M20 43H28V48H20ZM36 43H44V48H36Z', b) + p('M20 53L24 57L28 53L32 57L36 53L40 57L44 53V55L40 59L36 55L32 59L28 55L24 59L20 55Z', b),
  // A clasped book with an eye
  warlock: (a, b) => p('M10 6H50L54 10V54L50 58H10Z', a) + p('M10 6L6 10V54L10 58Z', b) + p('M17 32C23 22 41 22 47 32C41 42 23 42 17 32Z', b) + o(32, 32, 5.4, a) + p('M31 24H33V40H31Z', a)
    + p('M54 18H60V25H54ZM54 39H60V46H54Z', b) + l('M17 13H47M17 51H47', b, 2.4),
  // A closed helmet with a crest
  warrior: (a, b) => p('M32 2C44 2 52 8 56 18C50 12 44 11 36 12V20H28V12C28 6 29 3 32 2Z', b) + p('M32 14C45 14 52 22 52 35V50L38 60V40H46V32H18V40H26V60L12 50V35C12 22 19 14 32 14Z', a) + p('M30 34H34V58H30Z', a),
  // A rune sword
  deathknight: (a, b) => p('M32 1L40 10V40H24V10Z', a) + p('M9 38L22 41H42L55 38L51 48H13Z', a) + p('M28.5 48H35.5V58H28.5Z', a) + p('M32 54L38 60L32 64L26 60Z', b) + l('M32 9V15M28.6 20L35.4 24M35.4 20L28.6 24M32 28V35M29 31.5H35', b, 2.4),
  // Two crossed crescent blades
  demonhunter: (a, b) => { const g = (c: string) => p('M32 0C54 10 62 32 50 58C52 40 46 26 34 20C30 14 30 6 32 0Z', c) + l('M22 44L42 32', c, 5); return `<g transform="translate(2 2)">${g(a)}</g>` + `<g transform="translate(62 62) rotate(180)">${g(a)}</g>` + p('M46 8L60 2L55 18ZM18 56L4 62L9 46Z', b) + o(32, 32, 5, b); },
};

export const SUB_ICONS: Record<string, Draw> = {
  // Moon and star
  'druid/balance': (a, b) => p('M40 4C26 6 16 18 16 32C16 46 26 58 40 60C20 64 4 50 4 32C4 14 20 0 40 4Z', a) + spin(8, p('M41 16H45L43 25Z', b), 43, 32) + o(43, 32, 9, b),
  // Claw marks
  'druid/feral': (a, b) => p('M10 4C20 18 22 36 14 60C10 42 8 24 10 4Z', a) + p('M26 2C38 18 40 40 30 62C26 42 24 22 26 2Z', b) + p('M44 4C54 18 56 36 48 60C44 42 42 24 44 4Z', a),
  // Bear paw
  'druid/guardian': (a, b) => p('M32 28C44 28 52 38 52 47C52 55 45 58 39 56C34 54 30 54 25 56C19 58 12 55 12 47C12 38 20 28 32 28Z', a) + [[9, 27], [23, 17], [41, 17], [55, 27]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5.6" ry="7.6" fill="${a}"/>`).join('') + p('M9 6L12 17H6ZM23 0L26 7H20ZM41 0L44 7H38ZM55 6L58 17H52Z', b),
  // Tree
  'druid/restoration': (a, b) => o(32, 20, 16, a) + o(16, 28, 11, a) + o(48, 28, 11, a) + p('M28 26H36V48C40 52 46 54 52 60H36L32 56L28 60H12C18 54 24 52 28 48Z', b) + l('M32 34L22 25M32 34L42 25M32 28V14', b, 3.4),
  // Wolf head
  'hunter/beast-master': (a, b) => p('M10 4L24 16H40L54 4L56 28L48 42L38 60H26L16 42L8 28Z', a) + p('M18 28L28 33L25 36L18 33ZM46 28L36 33L39 36L46 33Z', b) + p('M27 48H37L32 54Z', b) + p('M14 12L20 18L14 23ZM50 12L44 18L50 23Z', b),
  // Target
  'hunter/marksman': (a, b) => ring(32, 32, 22, a, 5) + ring(32, 32, 10, a, 4) + o(32, 32, 4, b) + l('M32 2V14M32 50V62M2 32H14M50 32H62', b, 4.6),
  // Spear and feathers
  'hunter/survival': (a, b) => l('M8 58L42 22', a, 5) + p('M58 4L54 26L46 30L36 20L40 11Z', a) + p('M30 32C40 34 44 42 42 54C34 50 28 44 26 36Z', b) + p('M20 42C30 44 34 50 32 61C24 58 18 53 16 46Z', b),
  // An eye of power inside a rune circle
  'mage/arcane': (a, b) => ring(32, 32, 27, a, 3.6) + spin(3, p('M32 1L39 12H25Z', a) + o(32, 17, 2.6, b), 32, 32) + spin(3, l('M32 53V46', a, 3.4)) + p('M32 17L43 32L32 47L21 32Z', b) + p('M32 26L36 32L32 38L28 32Z', a),
  // Flame
  'mage/fire': (a, b) => p('M34 2C38 16 54 22 54 41C54 54 44 62 32 62C20 62 10 54 10 41C10 32 15 27 18 19C22 23 24 26 25 30C31 24 34 14 34 2Z', a) + p('M33 28C36 37 43 40 43 48C43 55 38 58 32 58C26 58 21 54 21 48C21 43 24 41 26 37C28 39 29 41 30 43C32 39 33 34 33 28Z', b),
  // Snowflake
  'mage/frost': (a, b) => spin(6, l('M32 32V4M32 14L24 7M32 14L40 7M32 24L25 18M32 24L39 18', a, 3.8)) + p('M32 24L39 28V36L32 40L25 36V28Z', b),
  // Barrel
  'monk/brewmaster': (a, b) => p('M16 6H48C54 20 54 44 48 58H16C10 44 10 20 16 6Z', a) + l('M13 18H51M13 46H51', b, 5) + l('M25 9C22 24 22 40 25 55M39 9C42 24 42 40 39 55', b, 2) + o(32, 32, 5.6, b),
  // Mist and drop
  'monk/mistweaver': (a, b) => l('M6 48H46C56 48 58 36 48 34C48 20 28 16 24 30C14 26 6 34 10 42', a, 5.4) + l('M14 58H42', a, 5) + p('M34 2C39 9 42 13 42 17C42 22 38 25 34 25C30 25 26 22 26 17C26 13 29 9 34 2Z', b),
  // Wind
  'monk/windwalker': (a, b) => l('M4 24H42C54 24 54 8 44 8C38 8 36 13 38 17', a, 5.4) + l('M4 36H50C62 36 62 54 50 54C44 54 42 49 44 45', b, 5.4) + l('M4 48H26C34 48 34 60 26 60', a, 5),
  // Sunburst
  'paladin/holy': (a, b) => spin(8, p('M32 1L37 19H27Z', a)) + spin(8, p('M32 8L34.6 18H29.4Z', b), 32, 32, 22.5) + o(32, 32, 12.5, a) + o(32, 32, 6.4, b),
  // Kite shield with a sun
  'paladin/protection': (a, b) => p('M32 2C42 8 50 9 58 8C58 34 50 52 32 62C14 52 6 34 6 8C14 9 22 8 32 2Z', a) + spin(8, p('M30.4 14H33.6L32 24Z', b), 32, 29) + o(32, 29, 7, b),
  // Winged sword
  'paladin/retribution': (a, b) => p('M32 1L37 8V42H27V8Z', a) + p('M29 47H35V58H29Z', a) + o(32, 60, 3.6, b) + flip(p('M27 40H4L8 34H2L8 28H3L11 21C14 29 20 33 27 34Z', b)) + p('M20 41H44V47H20Z', a),
  // Sun and moon in one disc
  'priest/discipline': (a, b) => p('M29 8A24 24 0 0 0 29 56Z', a) + p('M35 8A24 24 0 0 1 35 56C46 46 46 18 35 8Z', b) + p('M32 0L35 6V58L32 64L29 58V6Z', a) + [14, 23, 32, 41, 50].map((y) => l(`M${y === 32 ? 5 : y === 23 || y === 41 ? 6 : 11} ${y}H${y === 32 ? 0 : y === 23 || y === 41 ? 1 : 5}`, a, 3.4)).join('') + o(48, 32, 4, b),
  // Wings and halo
  'priest/holy': (a, b) => `<ellipse cx="32" cy="10" rx="13" ry="5" fill="none" stroke="${b}" stroke-width="3.6"/>` + flip(p('M29 60C27 44 20 38 2 34C4 28 6 24 4 14C18 18 28 26 30 40Z', a)) + p('M32 20L36 30L32 50L28 30Z', b),
  // Void spiral
  'priest/shadow': (a, b) => l('M32 32C35 27 42 30 41 36C40 45 28 47 23 39C17 28 27 15 40 17C56 20 60 40 50 51C37 64 12 58 6 38', a, 6) + p('M20 4L24 14L14 20ZM58 10L52 15L60 21Z', b) + o(32, 34, 4.4, b),
  // Poisoned dagger
  'rogue/assassin': (a, b) => p('M32 62L25 52V26H39V52Z', a) + p('M14 18H50V26H14Z', a) + p('M28 6H36V18H28Z', a) + o(32, 5, 4.4, b) + l('M32 30V50', b, 3) + p('M52 36C56 42 58 45 58 48.5A6 6 0 0 1 46 48.5C46 45 48 42 52 36ZM12 42C14.6 46 16 48 16 50.4A4 4 0 0 1 8 50.4C8 48 9.4 46 12 42Z', b),
  // Cutlass and coin
  'rogue/outlaw': (a, b) => p('M4 4C30 6 50 20 54 40L44 48C42 32 28 16 4 4Z', a) + l('M40 34C52 34 58 42 54 52C50 60 42 58 42 52', b, 4) + l('M46 45L58 60', a, 6) + o(18, 46, 13, b) + ring(18, 46, 8, a, 2.6) + p('M18 41L21.6 46L18 51L14.4 46Z', a),
  // Hood
  'rogue/subtlety': (a, b) => p('M32 2C48 8 56 24 58 60H42L46 40C45 28 40 22 32 18C24 22 19 28 18 40L22 60H6C8 24 16 8 32 2Z', a) + p('M22 36L30 40L23 42ZM42 36L34 40L41 42Z', b) + p('M24 50C29 47 35 47 40 50L36 60H28Z', a),
  // Storm cloud and lightning
  'shaman/elemental': (a, b) => p('M18 34C6 34 2 20 14 16C16 4 34 0 40 10C54 6 62 20 56 28C54 32 50 34 46 34Z', a) + p('M36 24L20 44H30L24 62L46 38H35L42 24Z', b),
  // Axe and lightning
  'shaman/enhancement': (a, b) => p('M29 6H35V62H29Z', a) + p('M35 10C44 10 50 6 56 2C62 14 62 28 56 40C50 34 44 31 35 31Z', a) + p('M29 14L20 11V30L29 27Z', a) + p('M16 32L4 48H12L8 62L24 44H15L20 32Z', b) + p('M48 44L42 52H47L44 63L56 50H50L54 44Z', b),
  // Wave
  'shaman/restoration': (a, b) => p('M4 48C6 22 26 6 48 14C38 14 32 20 34 28C38 40 52 40 60 34C58 50 46 60 30 60C18 60 8 56 4 48Z', a) + l('M14 48C22 54 38 54 48 47', b, 4) + p('M50 2C54 7 56 10 56 13A6 6 0 0 1 44 13C44 10 46 7 50 2Z', b),
  // Hourglass
  'warlock/affliction': (a, b) => p('M10 2H54V9H10ZM10 55H54V62H10Z', a) + l('M15 9C15 22 27 26 27 32C27 38 15 42 15 55M49 9C49 22 37 26 37 32C37 38 49 42 49 55', a, 4.4) + p('M22 17H42C40 23 34 26 32 30C30 26 24 23 22 17Z', b) + p('M32 38C34 44 44 47 45 54H19C20 47 30 44 32 38Z', b),
  // Horned demon
  'warlock/demonology': (a, b) => flip(p('M18 28C4 26 0 14 6 2C8 12 14 16 24 18Z', b)) + p('M14 26C18 16 46 16 50 26L48 44L38 60H26L16 44Z', a) + p('M19 31L29 36L20 40ZM45 31L35 36L44 40Z', b) + p('M24 48H40L37 54L34 50L32 55L30 50L27 54Z', b),
  // Falling meteor
  'warlock/destruction': (a, b) => p('M62 2C50 6 36 8 22 20C14 27 8 34 7 42A19 19 0 0 0 44 50C52 42 48 34 54 26C49 27 46 28 43 31C46 21 53 12 62 2Z', b) + o(25, 43, 15, a) + p('M20 34L28 36L24 42L31 46L26 53L19 49L14 44L19 40Z', b),
  // Greatsword
  'warrior/arms': (a, b) => `<g transform="rotate(45 32 32)">${p('M32 -6L39 4V44H25V4Z', a) + l('M32 6V38', b, 3) + p('M12 44H52V51H12Z', b) + p('M28 51H36V64H28Z', a) + o(32, 67, 5, b)}</g>`,
  // Two crossed axes
  'warrior/fury': (a, b) => { const x = `<g transform="rotate(38 32 40)">${p('M29 -2H35V66H29Z', a) + p('M35 2C42 3 48 0 52 -4C57 6 57 18 52 28C48 23 42 21 35 21Z', b)}</g>`; return `<g transform="translate(-3 2)">${x}</g><g transform="translate(67 2) scale(-1 1)">${x}</g>`; },
  // Round shield
  'warrior/protection': (a, b) => o(32, 32, 29, a) + ring(32, 32, 21.5, b, 3) + spin(8, o(32, 6.6, 2.2, b), 32, 32, 22.5) + spin(4, p('M29 12H35L33 24H31Z', b)) + o(32, 32, 7.4, b),
  // Drop with a rune
  'deathknight/blood': (a, b) => p('M32 2C44 20 54 30 54 42A22 21 0 0 1 10 42C10 30 20 20 32 2Z', a) + l('M32 26V54M32 34L42 28M32 34L22 28M24 46L32 40L40 46', b, 4),
  // Ice crystals
  'deathknight/frost': (a, b) => p('M32 1L42 16V46L32 60L22 46V16Z', a) + p('M12 20L19 30V48L13 57L4 46V31ZM52 20L45 30V48L51 57L60 46V31Z', a) + l('M32 6V54M32 18L38 23M32 18L26 23M32 32L38 37M32 32L26 37', b, 2.8),
  // Skull
  'deathknight/unholy': (a, b) => p('M32 3C50 3 58 15 58 29C58 39 53 43 47 46V57H17V46C11 43 6 39 6 29C6 15 14 3 32 3Z', a) + p('M14 27C18 22 26 24 28 30C28 36 20 40 16 36C13 33 13 30 14 27ZM50 27C46 22 38 24 36 30C36 36 44 40 48 36C51 33 51 30 50 27Z', b) + p('M32 37L36 44H28Z', b) + l('M25 49V57M32 49V57M39 49V57', b, 3),
  // Crescent slash
  'demonhunter/havoc': (a, b) => p('M10 62C-6 34 14 2 54 3C34 12 24 24 24 38C24 46 28 51 36 54C26 60 18 62 10 62Z', a) + l('M34 40C36 30 44 20 58 16M40 48C44 40 50 34 60 31', b, 4.4),
  // Burning ward
  'demonhunter/vengeance': (a, b) => p('M32 8L40 12L58 4L54 22L60 32L48 40L44 54L32 62L20 54L16 40L4 32L10 22L6 4L24 12Z', a) + p('M33 18C37 27 44 30 44 39A12 12 0 0 1 20 39C20 33 24 31 26 27C28 30 29 32 30 34C33 29 34 24 33 18Z', b),
  // Demon wings
  'demonhunter/wrath': (a, b) => flip(p('M29 20C24 12 14 8 2 12C8 18 8 24 4 34C10 31 14 32 16 40C20 36 24 37 26 46L30 40Z', a)) + p('M32 12L37 24L35 50L32 62L29 50L27 24Z', b) + flip(p('M28 14L24 4L31 11Z', b)),
};

export const drawIcon = (classId: string, subId: string | undefined, a: string, b: string): string =>
  ((subId && SUB_ICONS[`${classId}/${subId}`]) || CLASS_ICONS[classId] || CLASS_ICONS.warrior)(a, b);
