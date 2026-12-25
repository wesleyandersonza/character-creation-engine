/** The things that lie in the scenes. A thing has only qualities. The ways in "ways.ts" say what a player can do with such a quality. */
export type Quality = 'small' | 'hard' | 'heavy' | 'sharp' | 'weapon' | 'bow' | 'long' | 'cord' | 'wide' | 'cloth' | 'loud' | 'music' | 'banner' | 'fire' | 'light' | 'holy' | 'glass' | 'read' | 'mark' | 'food' | 'gift' | 'herb' | 'water' | 'living' | 'seed' | 'bone' | 'dark' | 'strange' | 'face';
export interface Thing { id: string; name: string; is: Quality[]; /** Where it can lie: "out" is under the sky, "in" is inside a house, and "all" is both. */ where: 'out' | 'in' | 'all' }
export const THINGS: Thing[] = `
stone | the stone | small hard heavy | out
rope | the rope | cord long | all
torch | the torch | fire light | all
lamp | the oil lamp | fire light small | in
bottle | the bottle of water | small glass water | all
herbs | the bundle of herbs | herb living small | out
seeds | the bag of seeds | seed living food small | out
bread | the loaf of bread | food gift small | all
bone | the old bone | bone food strange small | out
skull | the skull | bone dark strange hard | in
candle | the white candle | light holy fire small | in
chalk | the piece of chalk | mark small | in
book | the heavy book | read heavy wide | in
scroll | the scroll | read mark gift | in
flute | the flute | music loud small | all
drum | the drum | music loud wide | all
handbell | the small bell | loud holy small | all
glass | the hand mirror | glass gift face | in
knife | the knife | sharp small weapon | all
spear | the spear | sharp long weapon | all
sword | the plain sword | sharp weapon hard | all
shield | the round shield | wide hard heavy | all
bow | the bow | bow long | out
staff | the walking stick | long holy | all
cloak | the dark cloak | cloth dark wide | all
coin | the old coin | small gift dark | all
mask | the wooden mask | face dark gift | in
chain | the iron chain | cord heavy hard | in
hammer | the hammer | heavy hard weapon | all
net | the fishing net | cord wide | out
crystal | the cold crystal | strange glass light | all
feather | the black feather | living strange small | out
flag | the torn flag | banner cloth long | all
branch | the branch with leaves | living long herb | out
`.trim().split('\n').map((l) => { const [id, name, is, where] = l.split(' | '); return { id, name, is: is.split(' ') as Quality[], where: where as Thing['where'] }; });
export const getThing = (id: string) => THINGS.find((t) => t.id === id)!;
