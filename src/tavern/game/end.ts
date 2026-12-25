/** The last three scenes: the lake shows the people, the door shows the past, and the throne shows the path of the class. They use the same things and targets as all other scenes. */
import type { Target } from './ways';
export interface Fixed { thing: string; target: Target; text: string; end: string; reply: string; gives: string }
const rows = (s: string): Fixed[] => s.trim().split('\n').map((l) => { const [thing, target, text, end, reply, gives] = l.split(' | '); return { thing, target: target as Target, text, end, reply, gives }; });

/** At the lake: hold a thing in front of the gold mirror, or give it to the water. */
export const LAKE = rows(`
hammer | gold | Hold the hammer in front of the mirror. | You see a broad face with a strong nose, made for mountains and long winters. | The short people with the long memories. I will bring the strong beer. | dwarf
hammer | away | Let the hammer fall into the lake. | The waves become calm, and a strong jaw with two large teeth smiles at you. | That smile has ended many arguments, I am sure. | half-orc
branch | gold | Hold the branch in front of the mirror. | You see pointed ears, and eyes that have seen many summers. | How old are you? No, please do not tell me. | elf
branch | away | Lay the branch on the water. | It swims to the middle. You see a face with two homes: one in the forest, and one in the city. | The best of two worlds, and twice as many aunts. | half-elf
bread | gold | Eat the bread in front of the mirror. | You see a small, happy face with round cheeks and bright eyes. | I will find you a higher chair, and a second breakfast. | halfling
glass | away | Let the hand mirror look at the lake, and the lake look at the hand mirror. | Two mirrors, one idea! A small, clever face with a large nose laughs at you. | Please do not take my clock apart. The last one of you did that. | gnome
mask | gold | Hold the mask with the horns in front of the mirror. | When you take the mask down, the horns are still there. They are yours. | People will look at you. Let them look. | tiefling
torch | away | Hold the torch over the dark water. | Fire looks back at you from below, and around it shine a thousand scales. | You will never need a blanket. Please do not laugh near my curtains. | dragonborn
cloak | gold | Take off the hood in front of the mirror. | You see a face that could come from any village. It looks curious, and a little hungry. | The most dangerous kind. Nobody expects anything. | human
`);
/** At the door: what comes through the gold door belongs to home, and what goes to the road belongs to the way. */
export const DOOR = rows(`
candle | gold | Carry the candle through the door. | You see a quiet temple. You lit this candle there every evening. | So you know how to be silent. That is rare in a tavern. | acolyte
candle | away | Put the candle on the dark road. | It shines on a small hut, far away from everybody. You lived there with your thoughts. | And then you came to a tavern? That is a big step. | hermit
book | gold | Carry the book through the door. | You see a table with a hundred books. One of them is still open at your page. | I hope that you have brought back all the books that you borrowed. | sage
shield | gold | Carry the shield through the door. | You see long rows of tents, and somebody calls your number. | Then you also know how to peel potatoes. All soldiers know that. | soldier
shield | away | Hold the shield up, so that the road can see its sign. | A carriage stops, and the driver bows. Your family has a very long name. | I should have cleaned the good chair. | noble
coin | gold | Throw the coin through the door. | It lands under one of three cups. You always knew under which one. | Keep your hands on the table, please. Both of them. | charlatan
coin | away | Throw the coin on the dark road. | Somebody catches it and nods. The job begins at midnight, as always. | I did not hear that, and I did not see you. | criminal
flute | gold | Play the flute in front of the door. | A crowd begins to clap. You stand in the light, and you bow. | We have a small stage here. I am only telling you. | entertainer
bread | gold | Carry the bread through the door. | You see your village. Everybody has a piece of bread, because of you. | They still tell that story, and the monster becomes larger every year. | folk-hero
bread | away | Break the bread, and leave half of it beside the road. | Small, quick hands take it. You were hungry in these streets too. | I leave bread at the back door for children like you. | urchin
hammer | gold | Knock on the door with the hammer. | Your old workshop opens. The sign of your guild hangs over the fire. | Honest work. I can see it in your hands. | guild-artisan
rope | gold | Throw the rope through the door. | Somebody catches it and calls: “All on board!” You can smell salt. | That is why you walk like that. I thought that it was the beer. | sailor
rope | away | Tie the rope around your bag, and look at the road. | You see mountains, a tent and a very large sky. That was your home. | A roof makes you nervous, I think. We have a nice yard. | outlander
`);
/** In the hall of the Grey King, every class has its own ways to take the crown. */
export const THRONE = rows(`
sword | foe | Drop everything, run at the throne, and do not stop until it is over. | You do not feel his cold hands. There is only the fight, and then there is only you. | And afterwards you sleep for two days. I know your kind. | berserker
bone | self | Lift the bone, and call the spirits of the animals to your side. | A bear, a wolf and an eagle stand beside you, made of light. The King climbs behind his chair. | I thought that I saw a bear in the corner. I did not say anything. | totem
scroll | foe | Read the story of the King aloud, and also the part that he wants to hide. | “Stop!” he calls. You know how his story ends, and now he knows it too. | He became nervous. I saw it in his fingers. | lore
drum | self | Beat the drum, sing, and go forward with everybody behind you. | The whole valley sings with you. The King has never heard anything so loud. | A sword in one hand and a song in the mouth. Very stylish. | valor
book | foe | Open the book, and teach the King what he has forgotten. | He reads one page, and then another one. When he looks up, the crown lies in your hand. | A lesson, and not a punishment. That is the longer way. | knowledge
candle | self | Take the candle, and go to the grey people first. | You wake them one by one, with your warm hands. The King watches, and he slowly takes off his crown. | You turned your back on a king to help a baker. | life
candle | gold | Hold the candle beside the crown, and let it burn until there is no fog left. | It becomes brighter than the sun. When you can see again, the throne is empty. | You can put it out now. Thank you. My eyes! | light
branch | foe | Lay the branch at the foot of the throne. | Roots and flowers grow over the King until only his nose is free. | There are daisies on him now. He even likes them. | nature
hammer | away | Lift the hammer to the windows, and call the thunder. | The sky answers with one single bolt. The King drops his crown. | So did I. There is a new crack in this mug. | tempest
mask | gold | Put a wooden mask where the crown was, and smile. | The King is still looking for his crown in the wrong place. | He is still looking. I will not tell him. | trickery
hammer | foe | Lift the hammer, and say the name of your god. | Beside you, there is suddenly a second shadow with a spear. The King kneels. | I saw it too. It nodded at me. | war
stone | foe | Lay the stone on the ground, and call the land where you grew up. | The floor becomes soft, and it smells of rain. The throne sinks into it, very slowly. | Stones have long names. He had to wait. | land
feather | self | Hold the feather, and take the shape that you need tonight. | A large bear walks up to the throne. The King holds out the crown with two fingers. | I must ask you to change back before you sit down. | moon
sword | foe | Take the plain sword, and fight better than anybody else. | No tricks, no words. Seven steps, one hit, and the crown rolls over the floor. | Simple things are the hardest, if you want to do them well. | champion
chalk | foe | Look at the hall like a game, and mark the place where he will stand. | He lost at the first move. He only notices it at the fourth. | I will never play chess with you. | battlemaster
crystal | gold | Take the sword in one hand and the crystal in the other. | Your blade flies to you through the air, and it burns blue. | You called your sword, and it came. Can it bring plates? | eldritch
staff | foe | Put the stick away, and go to the King with open hands. | Whoever attacks you lies on the ground. You touch the crown with one finger, and it falls. | A hundred shadows, and you were not even out of breath. | hand
cloak | self | Step into the shadow of the throne. | The King asks where you are. You answer beside his ear. | Please use the door when you go home. I like to see my guests. | shadow
torch | away | Breathe, and let fire, water, earth and wind go in front of you. | Four winds run through the hall, and all of them know your name. | Next time, please leave the water outside. | elements
candle | self | Promise aloud to be honest and brave, and to protect the weak. | Your words shine on the wall behind you. The King cannot look at them. | I have heard this promise before, but I have not often seen it. | devotion
branch | self | Promise aloud to protect light, laughter and everything that grows. | The branch in your hand begins to flower, in the middle of winter. | Then this tavern is under your protection as well. Good. | ancients
chain | foe | Promise aloud to find those who did great harm, and to stop them. | He stands up from his throne. He knows that you mean him. | You looked at him, and the room became two steps smaller. | vengeance
bow | foe | Look for the weak spot of the King, and shoot twice. | There was only one sound, but there are two arrows, and the crown hangs on both of them. | I heard only one shot. That is how fast it was. | hunter
flute | away | Whistle once, and wait for your friend with the four legs. | Somebody jumps through the window, takes the crown from his head, and brings it to you. | What a good friend. And such clean teeth! | beastmaster
rope | gold | Climb down from the ceiling, and take the crown before he looks up. | He scratches his head for a minute. Then he understands. | You are welcome here. My silver is not here any more. | thief
bottle | foe | Bring the King his tea, as you have done all week. | He drinks, and he falls asleep in the middle of a word. He never saw your face. | You brought him tea every day! Remind me to pour my own. | assassin
scroll | gold | Let a hand that nobody can see lift the crown from his head. | The crown flies through the hall and bows to the King before it lands. | An invisible hand. So that is where my cheese went. | trickster
torch | foe | Tell him about the dragon in your family, and breathe in. | Your skin shines like scales. The King remembers an old fear. | That explains why you never use a blanket. | draconic
crystal | self | Hold the crystal, and let happen what wants to happen. | The King is a goat for a moment, and then a chair, and then he gives up. | My cat is blue now. Is it for ever? | wild
flute | self | Call somebody beautiful, with a crown of thorns and a dangerous smile. | The hall smells of roses. The King forgets why he ever wanted a crown. | Do not eat what they give you. But you know that already. | archfey
skull | foe | Call somebody with burning eyes, and a contract in one hand. | The King reads the small letters and becomes even paler. He signs. | It smelled of smoke here. I thought that it was the kitchen. | fiend
crystal | away | Call something without a shape. It is older than the stars. | It only looks at him. After that, he does not remember that he was a king. | I looked at it for one second. I forgot the word for “spoon”. | oldone
torch | self | Draw a circle of light around everybody with the torch. | He throws everything that he has. Not one hair is burnt, and then he is tired. | Not one hair. I counted. | abjuration
rope | away | Say one word, and stand on the other side of the hall. | You have even brought a friend. The crown is already in your bag. | You could also use the door, you know. | conjuration
glass | self | Look into the mirror, see how this ends, and smile. | The King sees your smile, and he understands. He puts the crown down himself. | Do you also know who will pay for the drinks tonight? | divination
coin | foe | Let the coin turn in front of his eyes, and speak very softly. | He begins to like you. He gives you the crown, and he thanks you for it. | I gave you a free meal, and I am still not sure why. | enchantment
torch | foe | Answer his cold with a very large fire. | It goes around your friends, and it hits only the throne. | It was larger than I expected. We had to buy a new roof. | evocation
glass | foe | Show him an army in the mirror. | It is not real, but he does not know that. He runs, and the crown stays. | I waved to one of your soldiers. I feel a little silly now. | illusion
skull | away | Wake those who fell here long ago, and ask them for help. | They stand up, and they are on your side. The King knows some of their faces. | They were polite. They only smelled of cellar. | necromancy
coin | gold | Touch the iron throne with the coin, and turn it into sand. | The King sits on the floor in a large heap of sand, and the crown rolls to you. | I still find sand in my boots. | transmutation
`);
export const LAKE_TEXT = ['All roads meet at a still lake. Over the water hangs a gold mirror. For the first time today, you can see your own face.', 'The fog opens, and there is a lake without a wave. A gold mirror waits over the water. “Who are you?” it asks without words.'];
export const DOOR_TEXT = ['Beside the lake stands a door without a house, and its frame is gold. Behind it, the world still has its colours. It is the place where you lived before all of this.', 'A gold door stands alone in the field. When you come closer, it opens, and you can see yesterday.'];
