/**
 * What is different between the editions of the app, for the parts that all of them share. The pixel edition is the starting point.
 * An edition sets its own values once, before it draws the first page. See src/editions.
 */
import type { Look } from '../pdf/kit';
import type { Looks } from './looks';

export const edition = {
  /** Who makes the open choices for the player. */ helper: 'The barkeep',
  /** The place of a character without a campaign. */ alone: 'No campaign yet (ground floor)',
  /** How a player starts a campaign. */ start: 'You can add the character to a campaign later. To start a new campaign, go up the stairs.',
  /** What happened to a campaign from a file. */ opened: (name: string, fresh: boolean) => (fresh ? `${name} has its own floor now.` : `The news for ${name} is on the board.`),
  /** The colours of the PDF, and one thin line or two lines around each page. */
  pdf: { pal: { ink: '#43341f', soft: '#6a573b', field: '#fbf5e6', line: '#8f7a5a', accentInk: '#76551f', accentLine: '#a07f48', pip: 'dot' } as Look['pal'], plain: false, /** The address of the font for the headings. */ head: undefined as string | undefined },
  /** The picture of a character for the PDF, as a PNG file. */ picture: undefined as ((h: Looks) => HTMLCanvasElement | Promise<HTMLCanvasElement | undefined>) | undefined,
};
