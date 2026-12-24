export interface Background {
  id: string; name: string; page?: number; source: string; blurb: string;
  skills: string[]; tools: string[]; languages: number; gear: string[]; gold: number;
  feature: { name: string; text: string };
  /** Short ideas for the story boxes. */
  ideas: { trait: string[]; ideal: string[]; bond: string[]; flaw: string[] };
}
const app = 'Made for this app with the book’s rule for your own background (page 149)';
export const BACKGROUNDS: Background[] = [
  {
    id: 'custom', name: 'Custom background', page: 149, source: 'Dungeons & Dragonflights', blurb: 'Choose any two skills, and two tools or languages. Agree the rest with your GM.',
    skills: [], tools: [], languages: 0, gear: ['Common clothes'], gold: 10,
    feature: { name: 'Your own feature', text: 'Agree with your GM on one helpful thing that your past gives you. It can be a contact, a place to stay or some special knowledge.' },
    ideas: { trait: ['I always make a plan before I act.'], ideal: ['I want to protect people who cannot protect themselves.'], bond: ['I will repay the person who raised me.'], flaw: ['I find it hard to trust strangers.'] },
  },
  {
    id: 'argent-crusader', name: 'Argent Crusader', page: 150, source: 'Dungeons & Dragonflights', blurb: 'You fight the undead beside people of every class and race.',
    skills: ['religion', 'athletics'], tools: ['One gaming set', 'Vehicles (land)'], languages: 0, gear: ['Fine clothes', 'Gaming set', 'Holy symbol', 'Traveller’s clothes', 'Belt pouch'], gold: 15,
    feature: { name: 'Unyielding Resolve', text: 'You have advantage on saves against fear when an undead causes it. Once between long rests, you can cast Bless, but it helps only against undead.' },
    ideas: {
      trait: ['I polish my armour every evening.', 'I greet every stranger as a possible friend.', 'I speak softly near graves.'],
      ideal: ['Hope grows when people stand together.', 'A promise matters most when it is hard to keep.'],
      bond: ['I carry the name of each friend that I lost.', 'A small chapel taught me everything I know.'],
      flaw: ['I expect others to be as strict as I am.', 'I walk into danger before I think.'],
    },
  },
  {
    id: 'cenarion-protector', name: 'Cenarion Protector', page: 152, source: 'Dungeons & Dragonflights', blurb: 'You guard wild places and the animals that live there.',
    skills: ['nature', 'medicine'], tools: ['Herbalism kit', 'One artisan’s tool'], languages: 0, gear: ['Druid’s robes', 'Herbalism kit', 'Artisan’s tools', 'Small token of the forest', 'Belt pouch'], gold: 10,
    feature: { name: 'Nature’s Guardian', text: 'Your group cannot get lost in the wild, except by magic. A DC 13 Nature check tells you if the land within 10 miles is cursed or changed. You understand the simple feelings of animals.' },
    ideas: {
      trait: ['I talk to trees when I am worried.', 'I collect seeds from every place that I visit.', 'I walk barefoot when I can.'],
      ideal: ['Take only what you need.', 'A wound in the land hurts everyone.'],
      bond: ['One old tree is my oldest friend.', 'I will heal the valley where I was born.'],
      flaw: ['Cities make me impatient.', 'I trust animals more quickly than people.'],
    },
  },
  {
    id: 'darkmoon-entertainer', name: 'Darkmoon Entertainer', page: 153, source: 'Dungeons & Dragonflights', blurb: 'You performed for large crowds at a travelling fair.',
    skills: ['performance', 'sleight'], tools: ['Disguise kit', 'One gaming set or musical instrument'], languages: 1, gear: ['Traveller’s clothes', 'Disguise kit', 'Cards or dice', 'Colourful scarf', 'Souvenir from the fair', 'Belt pouch'], gold: 10,
    feature: { name: 'Mesmerizing Performance', text: 'After a show of 1 minute, you have advantage on Deception checks to distract people. Your shows also pay for a good room at most inns.' },
    ideas: {
      trait: ['I turn every meal into a small show.', 'I remember the name of everyone who claps.', 'I practise one trick all day.'],
      ideal: ['A laugh can save a bad day.', 'Wonder belongs to everyone.'],
      bond: ['My troupe is my family.', 'I want to learn who really owns the fair.'],
      flaw: ['I need people to look at me.', 'I make promises that sound good and are hard to keep.'],
    },
  },
  {
    id: 'double-agent', name: 'Double Agent', page: 154, source: 'Dungeons & Dragonflights', blurb: 'You give false information to one group while you work for another.',
    skills: ['deception', 'insight'], tools: ['Forgery kit'], languages: 1, gear: ['Forgery kit', 'Dagger', 'Chalk (2)', 'Parchment (4)', 'Ink and quill', 'Traveller’s clothes', 'Belt pouch'], gold: 15,
    feature: { name: 'Two Sides of One Coin', text: 'You have contacts in both groups. They often forgive your small crimes, and you can arrange meetings with their officials.' },
    ideas: {
      trait: ['I stay calm, whatever happens.', 'I ask many questions first, and only then do I act.', 'I show my true self only to close friends.'],
      ideal: ['Secrets are safest when nobody trusts anybody.', 'I use my position to help good people escape punishment.'],
      bond: ['I began to lie in order to protect someone I love.', 'I work to weaken the people who hurt my home.'],
      flaw: ['I always believe that I am one step ahead.', 'I think that everyone is a spy.'],
    },
  },
  {
    id: 'earthen-ring', name: 'Earthen Ring Member', page: 155, source: 'Dungeons & Dragonflights', blurb: 'You listen to the elements and help to keep them calm.',
    skills: ['nature', 'medicine'], tools: ['Herbalism kit', 'One musical instrument'], languages: 0, gear: ['Traveller’s clothes', 'Herbalism kit', 'Musical instrument', 'Talisman from your teacher', 'Belt pouch'], gold: 10,
    feature: { name: 'Elemental Attunement', text: 'You know the language of elementals. You can tell when a storm or an earthquake is near. Once between long rests, you can cast Augury as a ritual, if the elements care about your question.' },
    ideas: {
      trait: ['I ask the wind for advice.', 'I am slow to speak and slow to anger.', 'I leave a small gift at every river.'],
      ideal: ['Balance matters more than victory.', 'Every spirit deserves respect.'],
      bond: ['My teacher’s talisman never leaves my neck.', 'I search for a spirit that has gone silent.'],
      flaw: ['I forget that others cannot hear the elements.', 'I take responsibility for every storm.'],
    },
  },
  {
    id: 'ex-buccaneer', name: 'Ex Buccaneer', page: 156, source: 'Dungeons & Dragonflights', blurb: 'You left a pirate crew and now look for a better life.',
    skills: ['deception', 'athletics'], tools: ['Navigator’s tools', 'One artisan’s tool'], languages: 0, gear: ['Common clothes', 'Navigator’s tools', 'Souvenir from your pirate days', 'Token of your new path', 'Belt pouch'], gold: 10,
    feature: { name: 'Seasoned Scalawag', text: 'You swim at full speed. Choose one: advantage on Deception checks that help with a crime, or advantage on Survival checks at sea.' },
    ideas: {
      trait: ['I sing old sea songs when I work.', 'I always know where the wind comes from.', 'I share my food with anyone who is hungry.'],
      ideal: ['Everyone can begin again.', 'No one should own the sea.'],
      bond: ['I must repay a village that my crew robbed.', 'My old captain is still looking for me.'],
      flaw: ['I lie before I notice it.', 'Shiny things still tempt me.'],
    },
  },
  {
    id: 'faction-fostered', name: 'Faction Fostered', page: 157, source: 'Dungeons & Dragonflights', blurb: 'The other faction found you as a child and raised you.',
    skills: ['history', 'perception'], tools: [], languages: 2, gear: ['Common clothes', 'Hooded cloak', 'Trinket from your faction', 'Letter that proves your loyalty', 'Belt pouch'], gold: 10,
    feature: { name: 'A False Allegiance', text: 'You can enter villages and cities of both factions. People may stare, but they do not stop you or attack you.' },
    ideas: {
      trait: ['I smile often, but I trust few people outside my family.', 'Every stranger has a story, and I want to hear it.', 'I feel safe only on the open road.'],
      ideal: ['I never betray a friend, whichever side they are on.', 'All peoples deserve peace.'],
      bond: ['I owe everything to the people who took me in.', 'One day I will find the parents who left me.'],
      flaw: ['I hide my feelings about where I came from.', 'I try too hard to please my new faction.'],
    },
  },
  {
    id: 'kirin-tor', name: 'Kirin Tor Apprentice', page: 157, source: 'Dungeons & Dragonflights', blurb: 'You studied magic with the great mages of Dalaran.',
    skills: ['arcana', 'history'], tools: ['One artisan’s tool'], languages: 1, gear: ['Fine ink and quill', 'Chalk', 'Scroll case with parchment (5)', 'Robes', 'Candle', 'Tinderbox', 'Belt pouch'], gold: 15,
    feature: { name: 'A Prominent Mentor', text: 'You know a respected mage who can answer your questions. Once between long rests, you can cast Message to your mentor over any distance. Your mentor may be too busy to answer at once.' },
    ideas: {
      trait: ['I repeat my mentor’s lessons often.', 'I am amazed by everything new.', 'I enjoy a difficult puzzle.'],
      ideal: ['Magic can protect the world from evil.', 'New kinds of magic are waiting to be found.'],
      bond: ['I search for a scroll that holds the knowledge I need.', 'I will bring honour to my family.'],
      flaw: ['I cannot refuse a chance to learn a new spell.', 'I never learned how to behave at a party.'],
    },
  },
  {
    id: 'league-explorer', name: 'League of Explorers Novice', page: 158, source: 'Dungeons & Dragonflights', blurb: 'You search for old ruins and lost objects.',
    skills: ['history', 'investigation'], tools: ['Cartographer’s tools', 'One artisan’s tool'], languages: 1, gear: ['Traveller’s clothes', 'Cartographer’s tools', 'Find from an old expedition', 'Map of an unknown region', 'Belt pouch'], gold: 10,
    feature: { name: 'Trailblazer', text: 'You do not get lost, except by magic. You remember the plan of every place that you visited in the last 24 hours. You have advantage on passive Perception to notice traps.' },
    ideas: {
      trait: ['I draw everything that I find.', 'I read signs aloud, even in the dark.', 'I dust things with my sleeve.'],
      ideal: ['The past belongs to everyone.', 'A closed door is a question.'],
      bond: ['My first map has a mistake, and I must correct it.', 'I look for the camp where my teacher disappeared.'],
      flaw: ['I touch things that I should leave alone.', 'I explain too much.'],
    },
  },
  {
    id: 'lorewalker', name: 'Lorewalker', page: 160, source: 'Dungeons & Dragonflights', blurb: 'You collect the stories of Azeroth and keep them safe.',
    skills: ['history', 'insight'], tools: ['Calligrapher’s supplies', 'One musical instrument'], languages: 0, gear: ['Calligrapher’s supplies', 'Musical instrument', 'Book of old stories', 'Magnifying glass', 'Belt pouch'], gold: 10,
    feature: { name: 'Scholarly Insight', text: 'You have advantage on History checks about hidden knowledge and secret codes. After 10 minutes and a DC 13 History check, you can understand a language, as with Comprehend Languages.' },
    ideas: {
      trait: ['I have a story for every situation.', 'I write in my notebook during fights.', 'I ask old people about their youth.'],
      ideal: ['A forgotten story is a lost friend.', 'Truth is more useful than comfort.'],
      bond: ['I promised to finish my teacher’s last book.', 'One page is missing, and I will find it.'],
      flaw: ['I correct people at the wrong moment.', 'I follow a good story into danger.'],
    },
  },
  {
    id: 'ravenholdt', name: 'Ravenholdt Operative', page: 161, source: 'Dungeons & Dragonflights', blurb: 'You worked in secret for a hidden order.',
    skills: ['stealth', 'investigation'], tools: ['Poisoner’s kit', 'Disguise kit'], languages: 0, gear: ['Dark simple clothes', 'Poisoner’s kit', 'Thieves’ tools', 'False identity papers', 'Dagger', 'Belt pouch'], gold: 15,
    feature: { name: 'Shadow Network', text: 'Spies and informants help you to find news and safe houses. You have advantage on Investigation checks for secrets in cities.' },
    ideas: {
      trait: ['I sit where I can see the door.', 'I answer questions with questions.', 'I learn the name of every guard.'],
      ideal: ['Information is stronger than a sword.', 'I choose my targets, and nobody else does.'],
      bond: ['Someone in the order saved my life.', 'I keep one secret that could start a war.'],
      flaw: ['I read letters that are not mine.', 'I do not know how to rest.'],
    },
  },
  {
    id: 'renegade-defector', name: 'Renegade Defector', page: 162, source: 'Dungeons & Dragonflights', blurb: 'You left your faction and now follow your own path.',
    skills: ['insight', 'survival'], tools: ['One gaming set or musical instrument'], languages: 0, gear: ['Common clothes', 'Disguise kit', 'Gaming set or instrument', 'Memento of your old faction', 'Belt pouch'], gold: 10,
    feature: { name: 'Faction Saboteur', text: 'You have advantage on Deception checks to pass as a member of your old faction. You can use Intelligence in place of Charisma for Deception.' },
    ideas: {
      trait: ['I pack my bag every night.', 'I laugh at flags and titles.', 'I share a fire with anyone who is polite.'],
      ideal: ['Nobody should obey without a reason.', 'I decide who I am.'],
      bond: ['A friend stayed behind when I left.', 'I still keep my old badge, and I do not know why.'],
      flaw: ['I leave before others can leave me.', 'I refuse orders, even good ones.'],
    },
  },
  {
    id: 'steamwheedle', name: 'Steamwheedle Merchant', page: 163, source: 'Dungeons & Dragonflights', blurb: 'You trade with everyone and know the price of everything.',
    skills: ['persuasion', 'insight'], tools: ['Navigator’s tools', 'One artisan’s tool'], languages: 0, gear: ['Fine clothes', 'Navigator’s tools', 'Artisan’s tools', 'Token of a good deal', 'Belt pouch'], gold: 50,
    feature: { name: 'Trade Connections', text: 'You speak Goblin. Your contacts help you to find rare goods and market news. You have advantage on Persuasion checks about trade.' },
    ideas: {
      trait: ['I count coins when I am nervous.', 'I never pay the first price.', 'I give every customer a nickname.'],
      ideal: ['A fair deal makes two friends.', 'Trade stops more wars than soldiers do.'],
      bond: ['My first shop burned down, and I will build it again.', 'I still owe my partner half of a ship.'],
      flaw: ['I sell things before I own them.', 'I value people by what they can pay.'],
    },
  },
  {
    id: 'tribal-member', name: 'Tribal Member', page: 164, source: 'Dungeons & Dragonflights', blurb: 'You grew up with your tribe on its own land.',
    skills: ['nature', 'survival'], tools: ['One artisan’s tool', 'One musical instrument'], languages: 0, gear: ['Traveller’s clothes', 'Artisan’s tools', 'Musical instrument', 'Tribal trinket', 'Belt pouch'], gold: 10,
    feature: { name: 'At One with Nature', text: 'You know where to find water, shelter and food within several miles of your home. You are also good at this in places with a similar climate.' },
    ideas: {
      trait: ['I speak plainly and miss hidden meanings.', 'I am friendly to everyone.', 'Large buildings amaze me.'],
      ideal: ['A tribe that works together is strong.', 'All living things have their place.'],
      bond: ['My tribe means everything to me.', 'I left home to prove my right to a new name.'],
      flaw: ['I do not trust arcane magic or the people who use it.', 'I never step back from a challenge.'],
    },
  },
  {
    id: 'battleground-veteran', name: 'Veteran of the Battlegrounds', page: 164, source: 'Dungeons & Dragonflights', blurb: 'You fought in the famous contests between the factions.',
    skills: ['athletics', 'perception'], tools: ['One gathering tool', 'One musical instrument'], languages: 0, gear: ['Common clothes', 'Gaming set', 'Gathering tool', 'Trophy from a victory', 'Tabard of your side', 'Belt pouch'], gold: 10,
    feature: { name: 'Battle-Hardened', text: 'After you plan the next fight with your group for 1 hour, each of you has +1 to initiative and 5 feet more speed on the first turn. Everyone must follow the plan.' },
    ideas: {
      trait: ['I give every plan a name.', 'I shake hands with those who beat me.', 'I wake up before sunrise to train.'],
      ideal: ['Honour matters more than the score.', 'A team wins, and a hero only helps.'],
      bond: ['I kept the flag from our best day.', 'My greatest rival is also my best friend.'],
      flaw: ['I turn everything into a contest.', 'I cannot forget a defeat.'],
    },
  },
  {
    id: 'acolyte', name: 'Acolyte', source: 'SRD 5.1', blurb: 'You served in a temple or a holy place.',
    skills: ['insight', 'religion'], tools: [], languages: 2, gear: ['Holy symbol', 'Prayer book', 'Incense (5)', 'Vestments', 'Common clothes', 'Belt pouch'], gold: 15,
    feature: { name: 'Shelter of the Faithful', text: 'Temples of your faith give you and your friends free healing and care. People who share your faith give you a simple place to live.' },
    ideas: {
      trait: ['I find a hopeful side to every problem.', 'I quote holy words in almost every situation.'],
      ideal: ['We must help people in need, whatever the cost.', 'Faith guides everything that I do.'],
      bond: ['I would die to recover a lost holy object of my faith.', 'I owe my life to the priest who took me in.'],
      flaw: ['I judge others severely, and myself more severely.', 'I trust the leaders of my temple too much.'],
    },
  },
  {
    id: 'harbor-smuggler', name: 'Harbor Smuggler', source: app, blurb: 'You moved secret goods through ports such as Booty Bay.',
    skills: ['sleight', 'stealth'], tools: ['Vehicles (water)', 'Thieves’ tools'], languages: 0, gear: ['Crowbar', 'Dark hooded clothes', 'Map of a coastline', 'Belt pouch'], gold: 15,
    feature: { name: 'Friends on the Docks', text: 'In any harbour town, you can find someone who will carry a message or a small package without asking questions.' },
    ideas: {
      trait: ['I always know the price of things.', 'I speak quietly and stand near the door.'],
      ideal: ['Every door opens for the right price.', 'People should be free to trade with anyone.'],
      bond: ['My ship was taken from me, and I will get it back.', 'I still send money to the crew’s families.'],
      flaw: ['I cannot leave a locked box alone.', 'I owe money to dangerous people.'],
    },
  },
  {
    id: 'village-healer', name: 'Village Healer', source: app, blurb: 'You cared for the sick and wounded of a small community.',
    skills: ['medicine', 'persuasion'], tools: ['Herbalism kit'], languages: 1, gear: ['Herbalism kit', 'Clean bandages', 'Notebook of remedies', 'Common clothes', 'Belt pouch'], gold: 10,
    feature: { name: 'Trusted Hands', text: 'Ordinary people trust you when they are ill or hurt. They give you simple food and shelter in return for your care.' },
    ideas: {
      trait: ['I ask everyone how they slept.', 'I stay calm when there is blood.'],
      ideal: ['Every life has the same value.', 'Knowledge should be shared.'],
      bond: ['I search for the cure that I did not find in time.', 'The people of my village are waiting for me.'],
      flaw: ['I forget to look after myself.', 'I cannot leave a wounded enemy to die.'],
    },
  },
  {
    id: 'caravan-guide', name: 'Caravan Guide', source: app, blurb: 'You led travellers through deserts, jungles and mountains.',
    skills: ['animal', 'survival'], tools: ['Vehicles (land)'], languages: 1, gear: ['Walking staff', 'Maps', 'Rope (50 feet)', 'Traveller’s clothes', 'Belt pouch'], gold: 10,
    feature: { name: 'Known Roads', text: 'You always remember the shape of the land. You can find a safe path between two towns that you have visited.' },
    ideas: {
      trait: ['I name every animal that I travel with.', 'I tell jokes when the road is hard.'],
      ideal: ['The journey matters more than the end.', 'I keep my promises to those I guide.'],
      bond: ['One caravan disappeared, and I must learn why.', 'My oldest animal companion travels with me.'],
      flaw: ['I refuse to ask for directions.', 'I grow restless after two nights in one place.'],
    },
  },
];
/** Backgrounds that have a new name in this version. */
export const OLD_BACKGROUNDS: Record<string, string> = { 'war-veteran': 'battleground-veteran' };
export const getBackground = (id?: string) => BACKGROUNDS.find((b) => b.id === id) ?? BACKGROUNDS[0];
