/**
 * The adventure of "Let's play a game...": a valley has lost its colours, and only one gold thing shines in every scene.
 * It was written for this app. A scene looks like this:
 *   @id | place in the picture | gold thing | title
 *   The text of the scene.
 *   ? The question
 *   > What the player says | what the barkeep answers | points for classes, and signs | the next scene
 * The signs are g (good), l (lawful) and c (chaotic). In the last scenes, "=" gives a subclass, "race=" a people and "past=" a background.
 */
export interface Choice { text: string; reply: string; points: Record<string, number>; signs: string[]; to?: string; sub?: string; race?: string[]; past?: string[] }
export interface GameScene { id: string; place: string; thing: string; title: string; text: string; ask: string; choices: Choice[] }
const SHORT: Record<string, string> = { bb: 'barbarian', bd: 'bard', cl: 'cleric', dr: 'druid', fi: 'fighter', mo: 'monk', pa: 'paladin', ra: 'ranger', ro: 'rogue', so: 'sorcerer', wa: 'warlock', wi: 'wizard' };

export const SCENES: Record<string, GameScene> = Object.fromEntries(`
@start | road | lantern | The grey morning
You wake up beside the road, and the valley has lost its colours. The grass is grey, and so is the sky. Only one thing still shines: a small gold lantern in the middle of the road. Then somebody calls for help in the fog.
? What do you do first?
> I run to the voice. | You did not even take your boots. I like you already. | fi2 pa2 bb1 g |
> I pick up the lantern and study it. | Look first, and then walk. The lantern has a story, and you want to read it. | wi2 cl1 ro1 l |
> I call back and ask who is there. | A good voice is the best rope in the fog. | bd2 wa1 so1 |
> I stand still and listen. | Most people only hear the shout. You also heard the footsteps behind it. | ra2 mo2 dr1 |

@cart | cart | key | The broken cart
An old woman sits beside a broken cart. Two shadows with long claws walk around her in circles. They have not seen you yet. Under a wheel shines a gold key.
? How do you help her?
> I step between her and the shadows. | A wall with a heartbeat. She will remember that. | fi2 pa2 mo1 g l |
> I shout as loudly as I can and run at them. | The shadows were surprised. To be honest, I was too. | bb3 bd1 c |
> I raise my hand, and light flies from my fingers. | And nobody taught you to ask before you do that indoors? | so2 wi1 wa1 cl1 |
> I take the key quietly and lead the shadows away. | They followed the sound of a stone that you threw. Clever. | ro3 ra1 bd1 |
> I speak softly. They were animals once. | One of them lay down at your feet. I would not have tried that. | dr3 cl1 ra1 g |

@fork | fork | sign | Four roads
The old woman is safe. “The Grey King took the colours,” she says. “Everything gold is something that he could not carry away. Follow it, and you will find him.” Behind her, a gold sign points in four directions.
? Which road do you take?
> The road to the fortress, where the shadows train their soldiers. | Straight to the place with the most swords. Of course. | fi1 bb1 pa1 mo1 | gate
> The road to the tower, where the books have become silent. | A tower full of secrets. Do not forget to eat. | wi1 so1 wa1 cl1 | tower
> The stairs to the city under the fog, where the market opens at night. | Keep one hand on your money, and the other hand on the exit. | ro1 bd1 wa1 mo1 | market
> The path into the old forest, where nobody cuts the trees. | The trees talk about visitors. Be polite. | dr1 ra1 cl1 bb1 | wolf

@gate | gate | medal | The guard without a face
The fortress has one gate, and a huge grey guard stands in it. It has no face. On its chest shines a gold medal for a battle that nobody remembers.
? How do you get past the guard?
> I throw myself at it with everything I have. | Doors and guards. For some people, there is no difference. | bb4 c | yard
> I watch how it moves, and I wait for a mistake. | It always lifted the left foot first. You saw it after three breaths. | fi3 mo1 | yard
> I say my name and ask for an honest duel. | It bowed to you. After a hundred years, it still knew how. | pa4 l | yard
> I let it strike, and I use its own weight against it. | It fell because of you, and you hardly touched it. | mo4 | yard

@yard | yard | sword | The yard of weapons
Behind the gate, weapons hang in long rows. All of them are grey and cold. Only one sword is gold, and it hums when you come closer.
? What do you take with you?
> The largest axe on the wall. | You did not ask if it was too heavy. The axe did not ask either. | bb3 | bridge
> A sword and a shield. I know how to use them. | Plain steel, and a hand that knows it. That wins most fights. | fi3 | soldiers
> The gold sword. I promise to use it for others. | It stopped humming when you promised. I think that it believed you. | pa3 g l | soldiers
> Nothing. My hands are enough. | The weapons looked a little hurt. | mo3 | bridge

@bridge | bridge | bell | The bridge of ropes
A narrow bridge hangs over a deep valley. You are not alone any more, because three prisoners from the fortress walk behind you. In the middle of the bridge, a gold bell begins to ring, and the ropes break one after another.
? What do you do?
> I hold the ropes with my bare hands until everybody is across. | Your hands will hurt tomorrow. The three of them will tell their children about it. | bb3 pa1 g | giant
> I run over the last boards before they fall. | Your feet touched four boards. The bridge had only three. | mo3 | giant
> I send the others first, and I go last. | The last one on the bridge is always the one that I want to serve first. | pa3 fi1 g | giant
> I find the strongest rope and tell everyone when to move. | Calm words, clear orders, and nobody looked down. | fi3 l | giant

@soldiers | camp | banner | The soldiers who forgot
Grey soldiers sit around a cold fire. They have forgotten their names and why they fight. Their banner lies in the mud, and it is gold.
? How do you wake them up?
> I raise the banner and tell them what it stands for. | They stood up one by one. I would have stood up too. | pa3 l | giant
> I teach them to stand in a line again. | The body remembers what the head forgets. A good teacher knows that. | fi3 l | giant
> I beat on my shield and shout until they shout with me. | They heard you in the next valley. | bb3 c | giant
> I sit down and breathe with them until they are calm. | Nobody spoke for an hour. Then the first one smiled. | mo3 g | giant

@giant | hall | heart | The giant in the great hall
In the great hall, a grey giant lifts one of your new friends high into the air. Through the cracks in its armour, you see a gold heart.
? How do you end this fight?
> I stop thinking. There is only anger, and pain cannot stop me. | I am glad that you were on our side of the room. | bb5 c | lake
> I have practised this one hit a thousand times. | The thousand and first was perfect. | fi5 | lake
> I say my oath aloud, and my blade begins to shine. | An oath is only words, until somebody means it. | pa5 l | lake
> I touch one point on its chest, and it cannot move. | One finger! The giant looked as surprised as I am. | mo5 | lake

@tower | tower | eye | The tower without a door
The tower has no door and no windows. High in the wall is a gold eye, and it looks at you.
? How do you get in?
> I read the small signs in the stone and find the right word. | It was a spelling mistake. Four hundred years, and only you noticed it. | wi4 l | library
> I touch the wall, and something in my blood answers. | The wall opened like an old friend. You looked surprised as well. | so4 | library
> I ask who is watching. Somebody always is. | It blinked first. That is a good sign in your line of work. | wa4 | library
> I kneel and ask for help from above. | The answer was a warm light, and a door in it. | cl4 | library

@library | library | book | The silent library
Thousands of grey books stand in the dark. When you come in, one gold book opens by itself.
? What do you do with it?
> I copy every important page before I touch anything else. | You brought your own ink. Naturally. | wi3 l | apprentice
> I laugh, because I can already do what it describes. | The author needed forty years. Do not tell them. | so3 c | mask
> I read the last page. Somebody has left me a message. | And the ink was still wet. You did not run away, though. | wa3 | mask
> I look for a page that can help the people outside. | You had all the secrets of the world, and you looked for medicine. | cl3 g | apprentice

@apprentice | study | bottle | The apprentice
A young apprentice lies on the floor of the study and breathes slowly. A gold bottle without a label stands on the table.
? What do you do?
> I test the liquid and compare it with the notes on the table. | Two drops, and not three. Three would have been a frog. | wi3 | storm
> I put my hands on the wound and pray. | I felt that here in the tavern. The candles stood up straight. | cl3 g | storm
> I give the apprentice some of the power inside me. | You are pale. Sit down, and eat something. | so3 g | storm
> I know somebody who can save them. I will owe a favour. | One more favour. I hope that you write them down. | wa3 | storm

@mask | study | mask | The mask that speaks
A gold mask floats in the air. “I can give you everything,” it says in a soft voice. “But first tell me what you are.”
? What do you answer?
> “I am a storm in the body of a person.” | That is a better answer than “hungry”, which is what I would have said. | so3 c | storm
> “I am somebody who listens to a good offer.” | Read the small letters. There are always small letters. | wa3 | storm
> “I am a student, and I have many questions for you.” | It gave up after the ninth question. | wi3 | storm
> “I serve something better than you.” | It stopped smiling. I did not know that a mask could do that. | cl3 l | storm

@storm | peak | bolt | The storm on the roof
You reach the top of the tower. Loose magic runs around you like water, and gold lightning hits the stones.
? How do you calm the storm?
> I draw a circle and work out where the next lightning will fall. | You were right, by the width of one hand. | wi5 l | lake
> I open my arms and let it flow through me. | Your hair will lie down again. Probably. | so5 c | lake
> I speak a name that nobody should know. | The storm went quiet, and so did every dog in the valley. | wa5 | lake
> I hold up my holy sign, and the light becomes gentle. | It was not your light, but it knew you. | cl5 | lake

@market | market | purse | The market of memories
In the city under the fog, the night market sells memories in small glasses. A thief runs past you with a gold purse, and somebody cries behind him.
? How do you stop him?
> I take the short way over the roofs. | He ran around the corner, and you already sat there. | ro4 | ball
> I start a song about a clumsy thief. Everybody laughs and blocks his way. | They still sing it. The third verse is not polite. | bd4 c | ball
> I whisper a word, and he becomes afraid of his own shadow. | Did you see that his shadow was afraid too? | wa4 | ball
> I stand still and catch his arm when he passes. | You did not even spill your tea. | mo4 | ball

@ball | ballroom | cup | The ball of the grey duke
The duke of the city gives a ball. Everybody wears a mask, and a gold cup goes from hand to hand. You see a drop of poison on its edge.
? What do you do?
> I change the cups. Nobody sees it. | And who drinks the other one? Never mind, I do not want to know. | ro3 | vault
> I make a long and funny speech, and everybody forgets to drink. | Forty minutes! Two guests asked you to marry them. | bd3 g | stage
> I know this poison. A voice in my dreams told me about it. | Your dreams are more useful than mine. I dream about onions. | wa3 | stage
> I knock the cup away with one quick movement. | They saw the cup fall. They did not see you move. | mo3 g | vault

@vault | vault | lock | The vault under the palace
Three locks protect the stolen memories of the city. The third one is gold, and it has teeth.
? How do you open it?
> I need two minutes and silence. I have opened worse ones. | It took one minute. You are too modest. | ro4 | thief
> The guards always sing the same song. The code is in the song. | Never trust a guard with a good voice. | bd4 | thief
> I ask the shadow under the door what it wants. | It only wanted somebody to talk to. They usually do. | wa3 | thief
> I close my eyes and listen to the wheels inside. | A lock breathes like a person. You only need patience. | mo3 ro1 | thief

@stage | stage | lute | The empty stage
Hundreds of grey people sit in the theatre, and they have forgotten how to feel. A gold lute waits on the stage.
? What do you do?
> I play until the first person cries. | It was the man in the last row. After that, all of them did. | bd4 g | thief
> I use the quiet moment to look behind the curtain. | There is always a second door behind a curtain. | ro4 | thief
> I let something very old speak with my voice. | It knew their names. I had to put down my glass. | wa3 | thief
> I move slowly, without music, and every eye follows me. | It was not a dance and not a fight. It was both. | mo3 bd1 | thief

@thief | roofs | moon | The master of thieves
High above the city, the master of thieves stands at the edge of a roof. In one hand he holds a gold moon made of glass. “One more step,” he says, “and I let it fall.”
? How do you get the moon?
> He looks at the wrong place. I am already behind him. | He is good. You are better, and I will count my spoons tonight. | ro5 | lake
> I tell him a true story about himself, and he begins to listen. | He gave it to you with both hands. Words are strange things. | bd5 g | lake
> I show him what waits for him in the dark. | He sat down and did not speak for a long time. | wa5 | lake
> I jump, catch the moon in the air, and land on one foot. | Yes, on one foot. The people in the street clapped. | mo5 | lake

@wolf | forest | leaf | The wolf between the trees
The path ends between old grey trees. A single gold leaf falls to the ground. Behind it, an enormous wolf comes out of the fog.
? What do you do?
> I look at its tracks. It is hurt, and it is not alone. | You looked at the ground, and I looked at the teeth. | ra4 | river
> I lower my head and greet it in its own way. | It answered. You have an accent, but a nice one. | dr4 g | river
> I show my teeth too. | You had a short talk without words. The wolf lost. | bb4 c | river
> I hold a light in my open hand and speak a blessing. | It walked beside you until the river. | cl4 g | river

@river | river | fish | The river without a sound
A wide river crosses your way, and it makes no sound. A gold fish waits under the surface and looks at you.
? How do you cross the river?
> I ask the river. It is older than the road. | Most people never ask. The water was very pleased. | dr3 | trap
> I follow the tracks of the deer to a shallow place. | The deer had solved the problem long before us. | ra3 | trap
> I swim. Cold water is good for the heart. | There was ice in it! I need a blanket when I only think of it. | bb3 | chapel
> I bless the water and walk in without fear. | The water came up to your knees and no higher. | cl3 | chapel

@trap | camp | trap | The camp of the hunters
You find a camp with empty tents. A gold trap holds the leg of a young deer. The hunters will come back soon.
? What do you do?
> I open the trap and hide our tracks. | They searched for two days, and they walked past you three times. | ra4 g | tree
> I turn into something that hunters are afraid of. | They ran so fast that they left their soup. | dr4 c | tree
> I wait for the hunters. They will learn something tonight. | I think that they grow vegetables now. | bb4 c | tree
> I heal the leg first. Everything else can wait. | The deer came back in the spring, with a small one. | cl4 g | tree

@chapel | chapel | candle | The chapel under the sky
An old chapel stands in the forest, and its roof is gone. One gold candle still burns. The dead under the floor cannot find rest.
? How do you help them?
> I say their names and light the other candles. | All forty-one names. You read every stone first. | cl4 l | tree
> I plant a seed in the middle of the floor. | There is a birch tree now. It is very quiet there, in a good way. | dr4 g | tree
> I guard the door until the morning. | Nothing came in, and nobody had to be afraid. | ra4 | tree
> I break the black stone that holds them. | With your head? You must let me look at that later. | bb4 c | tree

@tree | heartwood | seed | The heart of the forest
The oldest tree of the forest is dying. Something black with many legs sits on its gold heart and drinks.
? How do you save the tree?
> One arrow, between the third and the fourth eye. | You waited for the wind. I held my breath for you. | ra5 | lake
> I grow fur and claws, and I climb. | I will not ask how you got the leaves out of your teeth. | dr5 | lake
> I roar and pull it off with both hands. | The tree is a little bent now. It says that it does not mind. | bb5 c | lake
> I call the light of my god down through the leaves. | The whole forest looked like a window in a temple. | cl5 | lake

@lake | lake | mirror | The lake that shows your face
All roads meet at a still lake. The water is a mirror with a gold edge. For the first time today, you see your own face.
? Who looks back at you?
> A broad face with a strong nose, made for mountains and long winters. | The short people with long memories. I will bring the strong beer. | race=dwarf | memory
> A calm face with pointed ears, and eyes that have seen many summers. | How old are you? No, please do not tell me. | race=elf,half-elf | memory
> A small, happy face with bright eyes. | I will find you a higher chair. | race=halfling,gnome | memory
> A face with horns or with scales. | People will look at you. Let them look. | race=tiefling,dragonborn | memory
> A strong jaw and two large teeth. | That smile has ended many arguments, I am sure. | race=half-orc | memory
> A face that could come from any village. | The most dangerous kind. Nobody expects anything. | race=human,half-elf | memory

@memory | door | door | The door to yesterday
Beside the lake stands a door without a house, and its frame is gold. When you open it, you see the place where you lived before all of this.
? What do you see?
> A quiet room with old books, or a temple full of candles. | So you know how to be silent. That is rare in a tavern. | past=acolyte,sage,hermit | trial
> A narrow street, where I had to be quick to eat. | I left bread at the back door for children like you. | past=criminal,urchin,charlatan | trial
> A village where everybody knew my name and my work. | Honest work. I can see it in your hands. | past=folk-hero,guild-artisan | trial
> A bright house full of music and important guests. | Then I should have cleaned the good glasses. | past=noble,entertainer | trial
> A long way, a ship or a camp, and never the same bed twice. | The bed upstairs does not move. You will get used to it. | past=soldier,sailor,outlander | trial

@trial-barbarian | throne | axe | The Grey King
The fog opens. The Grey King sits on his throne with all the stolen colours in his crown. He looks at your anger and smiles. “What feeds this fire?” he asks.
? What do you answer?
> “The fight itself. I do not stop until it is over.” | And afterwards you sleep for two days. I know your kind. | =berserker
> “The spirits of the animals. They run beside me.” | I thought that I saw a bear in the corner. I did not say anything. | =totem
> “Nothing feeds it. It was always there.” | Then please do not get angry about the price of the soup. | =berserker
> “My ancestors. I carry their signs on my skin.” | They can come in too, if they wipe their feet. | =totem

@trial-bard | throne | lute | The Grey King
The fog opens. The Grey King sits on his throne with all the stolen colours in his crown. “I have silenced every song,” he says. “Why should I listen to yours?”
? What do you answer?
> “Because I know every story, and also how yours ends.” | He became nervous. I saw it in his fingers. | =lore
> “Because my song makes brave people braver, and they are right behind me.” | The whole valley was behind you. What a choir! | =valor
> “Because I know the one word that you are afraid of.” | You will tell me that word one day, when we are alone. | =lore
> “I do not sing for you. I sing, and I fight.” | A sword in one hand and a song in the mouth. Very stylish. | =valor

@trial-cleric | throne | sun | The Grey King
The fog opens. The Grey King sits on his throne with all the stolen colours in his crown. A gold sun rises behind you. “Who sends you?” he asks.
? What do you say about your god?
> “My god cares for the living and brings back the light.” | The room became warmer when you said that. | | sun
> “My god keeps secrets, and knows yours too.” | He put a hand over his pocket. Interesting. | | secret
> “My god speaks in leaves, rain and thunder.” | I felt a wind. All my windows are closed. | | sky
> “My god stands beside those who fight.” | And next to you, there was suddenly a second shadow with a spear. | =war

@sun | throne | sun | Light and life
The Grey King covers his eyes. Behind him, you see all the people whom he has made grey.
? What do you do now?
> I go to the people first, and I wake them with my hands. | You turned your back on a king to help a baker. | =life
> I let the light burn until there is no fog left. | You can put it out now. Thank you. My eyes! | =light

@secret | throne | mirror | The secret of the king
The Grey King becomes nervous. You know something about him that he has hidden for a hundred years.
? How do you use it?
> I tell him what I have learned, and I ask him to learn it too. | A lesson, and not a punishment. That is the longer way. | =knowledge
> I let him look for it in the wrong place, and I take his crown. | He is still looking. I will not tell him. | =trickery

@sky | throne | leaf | The voice of the sky
The windows of the hall break open. Your god has heard you, and the whole sky is listening.
? What do you call?
> Roots and flowers. They will grow over the throne. | There are daisies on it now. He even likes them. | =nature
> Thunder. He will hear it in his bones. | So did I. There is a new crack in this mug. | =tempest

@trial-druid | throne | leaf | The Grey King
The fog opens. The Grey King sits on his throne with all the stolen colours in his crown. “The wild world is only a story now,” he says.
? How do you show him that he is wrong?
> I call the magic of the land where I grew up. | The floor became soft, and it smelled of rain. | =land
> I become a bear and walk up to his throne. | I must ask you to change back before you sit down. | =moon
> I tell him the names of the old stones, and they wake up. | Stones have long names. He had to wait. | =land
> I look at the moon, and I choose the shape that I need. | Tonight it was a wolf. What will it be tomorrow? | =moon

@trial-fighter | throne | sword | The Grey King
The fog opens. The Grey King sits on his throne with all the stolen colours in his crown. He sends his best knight. The steps of the knight shake the floor.
? How do you win?
> I hit harder and better than anybody else. That is enough. | Simple things are the hardest, if you want to do them well. | =champion
> I read the fight like a game, and I am three moves ahead. | He lost at the first move. He only noticed it at the fourth. | =battlemaster
> My sword and my spell come from the same hand. | You called your sword, and it flew to you. Can it bring plates? | =eldritch

@trial-monk | throne | bell | The Grey King
The fog opens. The Grey King sits on his throne with all the stolen colours in his crown. A hundred shadows stand between you and him. Somewhere a gold bell rings once.
? How do you reach him?
> I walk straight on. Whoever attacks me lies on the ground. | A hundred shadows, and you were not even out of breath. | =hand
> I am a shadow too. They do not see that I pass. | He asked where you were, and you answered beside his ear. | =shadow
> I breathe, and water, fire and wind go in front of me. | Next time, please leave the water outside. | =elements

@trial-paladin | throne | banner | The Grey King
The fog opens. The Grey King sits on his throne with all the stolen colours in his crown. “Everybody breaks a promise in the end,” he says. “What was yours?”
? What did you promise?
> “To be honest and brave, and to protect the weak.” | I have heard this promise before, but I have not often seen it. | =devotion
> “To protect light, laughter and everything that grows.” | Then this tavern is under your protection as well. Good. | =ancients
> “To find those who did great harm, and to stop them.” | He stood up from his throne. He knew that you meant him. | =vengeance

@trial-ranger | throne | arrow | The Grey King
The fog opens. The Grey King sits on his throne with all the stolen colours in his crown. Beside him lies a beast that is larger than a horse.
? What is your plan?
> I know how such a beast fights. I have hunted larger ones. | You knew the weak spot before it had opened its eyes. | =hunter
> I am not alone either. My animal and I fight together. | It is welcome here. It gets the bone, and you get the soup. | =beastmaster
> I wait for the right moment, and I shoot twice. | I heard only one shot. That is how fast it was. | =hunter
> I whistle once, and somebody with four legs jumps from the dark. | What a good friend. And such clean teeth! | =beastmaster

@trial-rogue | throne | crown | The Grey King
The fog opens. The Grey King sits on his throne. The gold crown on his head holds all the stolen colours. He thinks that he is alone in the hall.
? How do you take the crown?
> I climb down from the ceiling, and it is gone before he looks up. | He scratched his head for a minute. Then he understood. | =thief
> I have been his servant for a week. He trusts me. | You brought him tea every day! And he never saw your face. | =assassin
> A hand that nobody can see lifts the crown from his head. | An invisible hand. So that is where my cheese went. | =trickster

@trial-sorcerer | throne | egg | The Grey King
The fog opens. The Grey King sits on his throne with all the stolen colours in his crown. “Your magic does not come from a book,” he says. “Where does it come from?”
? What do you tell him?
> “From a dragon, long ago. My skin remembers it.” | That explains why you never use a blanket. | =draconic
> “From chaos. I do not know what happens next, and you do not know it either.” | My cat is blue now. Is it for ever? | =wild
> “My family always had fire in the blood.” | And a little gold in the eyes. I noticed it when you came in. | =draconic
> “From the night when the sky was torn open, and I was born.” | I remember that night. The milk was sour for a month. | =wild

@trial-warlock | throne | eye | The Grey King
The fog opens. The Grey King sits on his throne with all the stolen colours in his crown. Then he sees who stands behind you, and he becomes pale.
? Who stands behind you?
> Somebody beautiful, with a crown of thorns and a dangerous smile. | Do not eat what they give you. But you know that already. | =archfey
> Somebody with burning eyes and a contract in one hand. | It smelled of smoke here. I thought that it was the kitchen. | =fiend
> Something without a shape. It whispers in a language older than the stars. | I looked at it for one second. I forgot the word for “spoon”. | =oldone

@trial-wizard | throne | book | The Grey King
The fog opens. The Grey King sits on his throne with all the stolen colours in his crown. You open your spellbook. It has many pages, but one part is used more than all others.
? What is in this part?
> Magic with power: walls that protect, and fire that does not. | The page with the fire has burn marks. The page with the walls does not. | | power
> Magic that changes the world, or brings something into it. | Yesterday this chair was a goat. I still think about that. | | change
> Magic for the mind: secrets, and gentle words. | I wanted to ask you something, but I think that you know it already. | | mind
> Magic about things that are not there, or not there any more. | That is a nice way to say it. | | veil

@power | throne | book | Shield or fire
The Grey King throws a wave of grey fire at you and your friends.
? Which spell do you use?
> A shield of light around everybody. | Not one hair was burnt. I counted. | =abjuration
> A larger fire. | It was larger. We had to buy a new roof. | =evocation

@change | throne | book | Here and there
The Grey King locks the hall with a wall of iron. It is thicker than a tree.
? Which spell do you use?
> I am suddenly on the other side, and I have brought a friend. | You could also use the door, you know. | =conjuration
> The iron becomes sand. | I still find sand in my boots. | =transmutation

@mind | throne | eye | A look and a word
The Grey King asks you to give up. He is sure that he will win.
? Which spell do you use?
> I have already seen how this ends. I only smile. | Do you also know who will pay for the drinks tonight? | =divination
> I look at him, and he begins to like me. | I gave you a free meal, and I am still not sure why. | =enchantment

@veil | throne | mirror | What is not there
The Grey King calls his whole army. It is very large, and you are only one person.
? Which spell do you use?
> He sees an army behind me. It is not real, but he does not know that. | I waved to one of your soldiers. I feel a little silly now. | =illusion
> Those who fell here long ago stand up, and they are on my side. | They were polite. They only smelled of cellar. | =necromancy
`.trim().split(/\n\n(?=@)/).map((block): [string, GameScene] => {
  const l = block.trim().split('\n'), [id, place, thing, title] = l[0].slice(1).split('|').map((s) => s.trim()), at = l.findIndex((s) => s.startsWith('? '));
  const choices = l.slice(at + 1).map((s): Choice => {
    const [text, reply, more = '', to] = s.slice(2).split('|').map((q) => q.trim()), c: Choice = { text, reply, points: {}, signs: [], to: to || undefined };
    for (const w of more.split(' ').filter(Boolean)) { const m = /^([a-z]{2})(\d)$/.exec(w); if (m) c.points[SHORT[m[1]]] = Number(m[2]); else if (w.startsWith('race=')) c.race = w.slice(5).split(','); else if (w.startsWith('past=')) c.past = w.slice(5).split(','); else if (w.startsWith('=')) c.sub = w.slice(1); else c.signs.push(w); } return c;
  });
  return [id, { id, place, thing, title, text: l.slice(1, at).join(' '), ask: l[at].slice(2), choices }];
}));
