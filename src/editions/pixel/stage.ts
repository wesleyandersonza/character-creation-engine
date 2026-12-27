/** Everything that this edition draws: the street, the room, the cellar, the close views, the barkeepers, the notes, the signs and the flags. Each edition has a file like this one. */
export { BAR, drawRoom, OUT, RW, SEATS, seatBox, seatsFor, SPOTS, TOP, VH, type Actor, type RoomState, type SpotId } from '../../tavern/art/room';
export { drawCellar, FRAMES, frameBox, PLACES, type CellarState, type End } from '../../tavern/art/cellar';
export { DOOR, drawFront, drawStreet, FH, FW, SH, SW } from '../../tavern/art/street';
export { drawPortal } from '../../tavern/art/portal';
export { drawWalk, WH } from '../../tavern/art/walk';
export { drawCloseup, planOf, spotBox, type CloseState, type Plan, type ThingId } from '../../tavern/art/closeup';
export { paintKeep, wallOf } from '../../tavern/Keep';
export { blueprint, boardWood, inkPortrait, nailHead } from '../../tavern/art/blueprint';
export { signLook } from '../../tavern/art/signs';
export { flag, type FlagId } from '../../tavern/art/flags';
import { paintDie } from '../../tavern/art/crystal';
export { drawWindow, icon, WH as WINDOW_H, WW as WINDOW_W } from '../../tavern/art/icons';
/** The crystal dice in the middle of a sheet. "grey" takes its colours away, and "open" cuts holes until nothing is left. */
export function paintCrystal(g: CanvasRenderingContext2D, w: number, h: number, cx: number, cy: number, r: number, turn: [number, number, number], grey = 0, open = 0) { const d = g.getImageData(0, 0, w, h); paintDie(d, cx, cy, r, turn, grey, open); g.putImageData(d, 0, 0); }
/** How many real pixels one pixel of the plan has. Pixel art has exactly one, and a painting has more. */
export const FINE: number = 1;
/** The class on the page, for the style sheet. */
export const STYLE: string = 'pixel-look';
export const FRONT_TEXT: string = 'A tavern in the evening. Its windows shine, smoke rises from the chimney, and a black cat sits on a barrel under the sign.';
