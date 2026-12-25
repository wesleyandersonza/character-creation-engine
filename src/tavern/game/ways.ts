/**
 * The ways to use a thing. Every line joins an intention with a target and with the qualities that a thing needs for it.
 *   intention | target | qualities, one of them is enough | what the creature must be, or "-" | what the player does | what happens | what happens, in other words
 * {T} is the thing, {F} is the creature, {G} is the gold thing, and {A} is the place far away. "!" before the intention: the thing is lost or broken afterwards.
 * The targets are: foe (the creature), gold (the gold thing), away (the place far away), and self (the player).
 */
import type { Intent } from './intent';
import type { Quality } from './things';
export type Target = 'foe' | 'gold' | 'away' | 'self';
export interface Way { id: number; intent: Intent; target: Target; needs: Quality[]; only: string[]; lost: boolean; text: string; ends: string[] }
export const WAYS: Way[] = `
strike | foe | weapon | - | Attack {F} with {T}. | Three quick blows, and {F} falls apart like dry clay. | {F} is strong, but you are better. After a short fight, it lies in pieces beside {G}.
strike | foe | hard | - | Hit {F} with {T}, exactly where it is weak. | You have seen the crack in its side. One hit with {T}, and {F} breaks.
strike | gold | weapon | - | Fight your way to {G} with {T}. | Step by step, you push {F} back, until you stand beside {G}.
break | foe | heavy | - | Run at {F} with {T} and a loud roar. | {F} has seen many fighters, but nobody who runs like that. Then it sees nothing any more. | You do not feel its blows at all. When you stop, {F} is only dust.
!break | gold | hard heavy | - | Smash everything that holds {G} with {T}. | Stones and chains fly through the air. When it is quiet again, {G} lies in front of your feet, and {T} is broken. | It takes one breath. The ground shakes, {T} breaks, and {G} is free.
!break | self | long hard | - | Break {T} with your bare hands, and show {F} how angry you are. | {F} looks at the pieces of {T}, and then at you. It runs away and leaves {G} behind.
shield | foe | wide | - | Hold {T} between {F} and everybody else. | {F} hits {T} again and again, and you do not move. At last, it becomes tired and lets go of {G}. | You take every blow with {T}. Behind you, nobody is hurt.
shield | gold | wide cloth | - | Protect {G} with {T} and with your own body. | {F} cannot reach {G} without going through you. It tries three times, and then it gives up.
shield | self | long wide weapon | - | Stand in the middle with {T} and say: “Nobody comes past me.” | It is only one sentence, but you mean it. {F} stops, and it does not take one more step.
aim | foe | bow | - | Wait for the wind, and shoot at {F} with {T}. | One arrow is enough. {F} falls, and it never knows where the arrow came from.
!aim | foe | sharp hard | - | Take your time, and throw {T} at {F} from far away. | {T} turns twice in the air and hits the right place. {F} falls down.
!aim | gold | small bow | - | Hit {G} with {T} from far away, so that it falls down to you. | {T} touches {G} only a little. It swings, it falls, and it lands in your hands. | You close one eye. A moment later, {G} rolls slowly towards you.
!distract | away | small hard glass | - | Throw {T} at {A}. {F} will look there, and not at you. | There is a loud crash. {F} turns around, and you take {G} from behind.
distract | away | loud | - | Make a noise with {T} near {A}, and then run around in a circle. | {F} walks slowly towards the noise. When it comes back, {G} is gone.
!distract | away | fire light | - | Throw {T} towards {A}, so that {F} follows the light. | The light dances over the ground, and {F} follows it like a cat. Nobody looks at {G} any more.
distract | foe | face cloth fire | - | Wave {T} in front of {F}, and let it run past you. | {F} runs at {T}, and you are not behind it. It does this three times, until {G} lies free.
sneak | self | cloth | - | Hide under {T}, and walk past {F} without a sound. | {F} looks at you and sees only a shadow. When it looks again, {G} is gone.
sneak | gold | cord long | - | Catch {G} with {T}, and pull it to you very quietly. | Nothing moves except {G}. It slides over the ground, slowly, until it is yours.
!sneak | gold | small face | - | Take {G}, and put {T} in its place. | {F} still guards {T}. It will notice the change in a hundred years. | Two hands, one breath. {F} does not know that it now guards {T}.
charm | foe | gift food | - | Offer {T} to {F}, and begin a friendly talk. | Nobody has given {F} a present for a hundred years. It talks for a long time, and then it gives you {G}. | {F} takes {T} and sits down. You talk about the weather, about home, and at last about {G}.
charm | foe | music | - | Play a slow song with {T} for {F}. | {F} listens until the last note. Then it opens its hands, and {G} is yours.
charm | foe | read face | - | Tell {F} a story about itself, and use {T} for it. | It is a good story, and {F} is the hero in it. In the last part, it gives {G} away, and so it does.
charm | gold | food gift music | - | Sit down beside {G} with {T}, and invite {F} to join you. | {F} looks to the left and to the right. Then it sits down, and in the end it pays for the evening with {G}. | It is a small party, but it is the first one for years. {F} smiles, and it lets you take {G}.
inspire | away | music loud banner | - | Go to {A} with {T}, and call all the grey people together. | First one comes, and then ten, and then all of them. {F} looks at the crowd and walks away.
inspire | self | music banner | - | Raise {T} and sing, until nobody is afraid any more. | Grey faces look up, and somebody sings with you. Fear leaves this place, and {F} leaves with it.
inspire | gold | light banner | - | Hold {T} beside {G}, so that everybody can see that there is still hope. | The light of {G} grows until it reaches the last window. {F} covers its eyes and steps back.
study | gold | read glass mark light | - | Look closely at {G} with the help of {T}. | There is a small mistake in the magic that holds it. You say the right word, and {G} is free. | You find the signs under the dust and read them twice. {G} opens by itself.
study | foe | read glass mark | - | Watch {F}, and find out with {T} how it was made. | Everything that was made has a rule. You find it, you say it aloud, and {F} stands still.
study | away | light glass | - | Look around at {A} with {T} before you do anything. | Somebody has left a message there, only for people who look twice. It tells you how to take {G}.
rite | gold | mark bone herb | - | Draw a circle around {G} with {T}, and speak the old words. | The circle begins to shine, line after line. {F} cannot cross it, and {G} floats into your hands.
rite | gold | holy read | - | Put {T} beside {G}, and speak the old words seven times. | After the seventh time, {G} rises into the air. {F} wants to follow it, but its feet do not obey. | The words are older than the valley. {F} knows them, and it bows.
rite | self | bone herb mark | - | Paint a sign on your forehead with {T}, and begin a ritual. | You say the same seven words seven times. {F} becomes thinner with each word, until the fog takes it.
rite | foe | holy bone | spirit undead | Hold up {T}, and send {F} back to the place where it belongs. | You know the words for such guests. {F} bows, and a door closes that nobody can see.
unleash | foe | strange fire glass | - | Let the power in your blood run through {T} at {F}. | You do not know how you do it. Light flies out of {T}, and {F} is gone.
!unleash | gold | strange glass fire | - | Hold {T} next to {G}, and let go of everything that you hold back. | {T} breaks into a thousand sparks, and all of them know you. {G} shines twice as bright.
unleash | away | strange light | - | Lift {T} towards {A}, and call the storm that sleeps inside you. | The air smells like rain. Lightning hits the ground, and {F} runs away from it.
!bargain | away | dark bone gift | - | Hold {T} out into the shadow at {A}, and ask what it wants. | A cold hand takes {T}. In return, {F} forgets why it came, and you take {G}.
bargain | self | dark sharp bone | - | Make a promise to the voice in your dreams, and seal it with {T}. | “Good,” says the voice. {F} hears it too, and it kneels down in front of you.
bargain | foe | dark strange | - | Show {T} to {F}, and tell it who sends you. | You say a name that nobody should know. {F} steps aside, and all lights become small for a moment.
bless | foe | herb water cloth | beast hurt lost | Look after the wounds of {F} with {T}. | It takes a long time, and {F} lets you do it. Then it pushes {G} towards you with its head. | Under the dirt, there is an old wound. You clean it, and {F} breathes out for the first time today.
bless | foe | holy light | - | Lift {T}, and ask your god to give {F} peace. | A warm light falls on {F}. It was so tired. It smiles, and it lets go of {G}.
bless | self | holy light water | - | Kneel down with {T}, and ask for help from above. | The answer is a warm light, and it shows you a safe way to {G}.
nature | foe | food herb living | beast | Put {T} on the ground for {F}, and speak to it in its own language. | {F} smells {T}, and then your hand. After that, you are friends, and friends share {G}.
!nature | away | seed living water | - | Give {T} to the earth at {A}, and ask the roots for help. | Green leaves break through the grey ground. They hold {F} gently, and they lift {G} up to you.
nature | self | living | - | Hold {T}, close your eyes, and become an animal. | You have four legs now, and very good ears. {F} meets something that it did not expect.
nature | gold | living herb water | - | Touch {G} with {T}, and wake the life that sleeps in it. | A small green leaf grows out of {G}. The fog moves back, and {F} moves back with it.
calm | self | long light holy cloth wide loud | - | Put {T} down, sit on the ground, and breathe until {F} becomes calm. | You breathe in, and you breathe out. After an hour, {F} sits beside you, and {G} lies between you.
calm | foe | cloth water light | - | Go to {F} slowly, with {T} in your open hands, and without any fear. | {F} waits for your fear, and there is none. It does not know what to do, and so it does nothing.
flow | foe | long cloth cord | - | Use {T} to turn the strength of {F} against itself. | {F} jumps, and you take one small step to the side. It falls over {T} and does not get up again.
flow | away | long cord | - | Jump over {F} with the help of {T}, by way of {A}. | Your foot touches the wall once, and then you land behind {F}. {G} is already in your hand.
!prepare | foe | cord | - | Lay {T} on the ground as a trap, and call {F}. | {F} takes three steps, and the third one is wrong. It hangs in {T}, and you walk past it.
!prepare | away | sharp food cord | - | Build a trap with {T} at {A}, and lead {F} into it. | You need a little time, but then everything happens as you planned it. {F} is caught.
prepare | gold | sharp long weapon | - | Hide beside {G} with {T} in your hands, and wait for the right moment. | You know where it will come from, and when. {F} comes, and you are ready.
`.trim().split('\n').map((l, id) => { const [i, target, needs, only, text, ...ends] = l.split(' | '); return { id, intent: i.replace('!', '') as Intent, lost: i.startsWith('!'), target: target as Target, needs: needs.split(' ') as Quality[], only: only === '-' ? [] : only.split(' '), text, ends }; });
