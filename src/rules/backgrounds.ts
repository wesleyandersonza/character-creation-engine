export interface Background {
  id: string; name: string; page?: number; source: string; blurb: string;
  skills: string[]; tools: string[]; languages: number; gear: string[]; gold: number;
  feature: { name: string; text: string };
  /** Short ideas for the story boxes. */
  ideas: { trait: string[]; ideal: string[]; bond: string[]; flaw: string[] };
}
const app = 'Made for this app with the handbook’s “Customizing a Background” rule (page 117)';
export const BACKGROUNDS: Background[] = [
  {
    id: 'custom', name: 'Custom background', page: 117, source: 'Heroes Handbook', blurb: 'Choose any two skills. Agree the rest with your GM.',
    skills: [], tools: [], languages: 0, gear: ['Common clothes'], gold: 10,
    feature: { name: 'Your own feature', text: 'Agree with your GM on one helpful thing that your past gives you. It can be a contact, a place to stay or some special knowledge.' },
    ideas: { trait: ['I always make a plan before I act.'], ideal: ['I want to protect people who cannot protect themselves.'], bond: ['I will repay the person who raised me.'], flaw: ['I find it hard to trust strangers.'] },
  },
  {
    id: 'double-agent', name: 'Double Agent', page: 118, source: 'Heroes Handbook', blurb: 'You give false information to one group while you work for another.',
    skills: ['deception', 'insight'], tools: ['Forgery kit'], languages: 1, gear: ['Forgery kit', 'Dagger', 'Chalk (2)', 'Parchment (4)', 'Ink and quill', 'Traveler’s clothes', 'Belt pouch'], gold: 15,
    feature: { name: 'Two Sides of One Coin', text: 'You have contacts in both groups. They often forgive your small crimes, and you can arrange meetings with their officials.' },
    ideas: {
      trait: ['I stay calm, whatever happens.', 'I collect as much information as I can before I act.', 'I show my true self only to close friends.'],
      ideal: ['Secrets are safest when nobody trusts anybody.', 'I use my position to help good people escape punishment.'],
      bond: ['I began to lie in order to protect someone I love.', 'I work to weaken the people who hurt my home.'],
      flaw: ['I always believe that I am one step ahead.', 'I think that everyone is a spy.'],
    },
  },
  {
    id: 'faction-fostered', name: 'Faction Fostered', page: 118, source: 'Heroes Handbook', blurb: 'The other faction found you as a child and raised you.',
    skills: ['history', 'perception'], tools: [], languages: 2, gear: ['Common clothes', 'Hooded cloak', 'Trinket from your faction', 'Book', 'Ink and quill', 'Belt pouch'], gold: 10,
    feature: { name: 'A False Allegiance', text: 'You can enter villages and cities of both factions. People may stare, but they do not stop you or attack you.' },
    ideas: {
      trait: ['I smile often, but I trust few people outside my family.', 'I love to talk to people and hear their stories.', 'I feel safe only on the open road.'],
      ideal: ['I never betray a friend, whichever side they are on.', 'All peoples deserve peace.'],
      bond: ['I owe everything to the people who took me in.', 'One day I will find the parents who left me.'],
      flaw: ['I hide my feelings about where I came from.', 'I try too hard to please my new faction.'],
    },
  },
  {
    id: 'kirin-tor', name: 'Kirin Tor Apprentice', page: 119, source: 'Heroes Handbook', blurb: 'You studied magic with the great mages of Dalaran.',
    skills: ['arcana', 'history'], tools: ['One artisan’s tool'], languages: 1, gear: ['Fine ink and quill', 'Chalk', 'Scroll case with parchment (5)', 'Robes', 'Candle', 'Tinderbox', 'Belt pouch'], gold: 15,
    feature: { name: 'A Prominent Mentor', text: 'You know a senior mage. Once a week, you can send a message of 100 words and receive a reply of the same length. You can do it sooner if you use a spell slot of level 2 or higher.' },
    ideas: {
      trait: ['I repeat my mentor’s lessons often.', 'I am amazed by everything new.', 'I enjoy a difficult puzzle.'],
      ideal: ['Magic can protect the world from evil.', 'New kinds of magic are waiting to be found.'],
      bond: ['I search for a scroll that holds the knowledge I need.', 'I will bring honour to my family.'],
      flaw: ['I cannot refuse a chance to learn a new spell.', 'I never learned how to behave at a party.'],
    },
  },
  {
    id: 'tribal-member', name: 'Tribal Member', page: 120, source: 'Heroes Handbook', blurb: 'You grew up with your tribe on its own land.',
    skills: ['nature', 'survival'], tools: ['One artisan’s tool', 'One musical instrument'], languages: 0, gear: ['Traveler’s clothes', 'Artisan’s tools', 'Musical instrument', 'Tribal trinket', 'Belt pouch'], gold: 10,
    feature: { name: 'At One with Nature', text: 'You know where to find water, shelter and food within several miles of your home. You are also good at this in places with a similar climate.' },
    ideas: {
      trait: ['I speak plainly and miss hidden meanings.', 'I am friendly to everyone.', 'Large buildings amaze me.'],
      ideal: ['A tribe that works together is strong.', 'All living things have their place.'],
      bond: ['My tribe means everything to me.', 'I left home to prove my right to a new name.'],
      flaw: ['I do not trust arcane magic or the people who use it.', 'I never step back from a challenge.'],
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
    id: 'war-veteran', name: 'War Veteran', source: app, blurb: 'You fought in one of Azeroth’s many wars.',
    skills: ['athletics', 'intimidation'], tools: ['One gaming set', 'Vehicles (land)'], languages: 0, gear: ['Badge of rank', 'Trophy from a battle', 'Dice', 'Common clothes', 'Belt pouch'], gold: 10,
    feature: { name: 'Old Comrades', text: 'Soldiers from your army recognise your rank. They share food, news and a place by the fire with you.' },
    ideas: {
      trait: ['I count the exits when I enter a room.', 'I tell war stories to anyone who will listen.'],
      ideal: ['Nobody gets left behind.', 'Peace is worth fighting for.'],
      bond: ['I carry a letter from a friend who did not come home.', 'My old unit is my family.'],
      flaw: ['Loud noises make me reach for my weapon.', 'I obey orders too quickly.'],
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
    skills: ['animal', 'survival'], tools: ['Vehicles (land)'], languages: 1, gear: ['Walking staff', 'Maps', 'Rope (50 feet)', 'Traveler’s clothes', 'Belt pouch'], gold: 10,
    feature: { name: 'Known Roads', text: 'You always remember the shape of the land. You can find a safe path between two towns that you have visited.' },
    ideas: {
      trait: ['I name every animal that I travel with.', 'I tell jokes when the road is hard.'],
      ideal: ['The journey matters more than the end.', 'I keep my promises to those I guide.'],
      bond: ['One caravan disappeared, and I must learn why.', 'My oldest animal companion travels with me.'],
      flaw: ['I refuse to ask for directions.', 'I grow restless after two nights in one place.'],
    },
  },
];
export const getBackground = (id?: string) => BACKGROUNDS.find((b) => b.id === id) ?? BACKGROUNDS[0];
