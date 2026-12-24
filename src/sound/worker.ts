/** Makes the sounds beside the page, so that the dice keep moving smoothly. */
import { make, type Order } from './recipes';

const page = self as unknown as { onmessage: (e: MessageEvent<[string, Order, number]>) => void; postMessage: (m: unknown, give: Transferable[]) => void };
page.onmessage = ({ data: [key, order, rate] }) => { const s = make(order, rate); page.postMessage([key, s], [s.left.buffer, s.right.buffer]); };
