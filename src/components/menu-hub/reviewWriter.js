// Drafts a Google review from what the guest tapped: their star rating, what they had,
// what stood out and who they came with. It only mentions things the guest selected, so the
// draft stays true to their visit; they can edit it before posting. `seed` picks between
// phrasings so "Write another" gives a fresh version. `dishes` are REVIEW_DISHES entries.

const OPENERS = {
  friends: [
    'Came here with friends and ended up staying much longer than we planned.',
    'This has become our go-to spot for catching up with friends.',
    'Visited with my friends and we had such a good time.',
  ],
  date: [
    'Came here on a date and the whole evening felt special.',
    'Such a lovely spot for a date in Gandhinagar.',
    'Visited with my partner and the vibe was just right.',
  ],
  family: [
    'Visited with family and everyone found something they liked.',
    'Brought my family here and it was a really nice outing.',
    'Great place to come with family, there is something for everyone on the menu.',
  ],
  solo: [
    'Came here by myself to unwind and it was exactly what I needed.',
    'A great spot to sit alone with a good drink.',
    'Dropped in solo and ended up staying for a while.',
  ],
  work: [
    'Came here to get some work done and it was a comfortable place to settle in.',
    'Had a work meeting here and it went really well.',
    'Good spot to work from, with great drinks to keep you going.',
  ],
  none: [
    'Really enjoyed my visit to Three O’Clock.',
    'Finally visited Three O’Clock in Koba and it lived up to the hype.',
    'Had a great time at Three O’Clock.',
  ],
};

const DISH_LINES = {
  5: {
    one: ['The {dishes} was excellent.', 'Tried the {dishes} and absolutely loved it.', 'The {dishes} was spot on.'],
    many: ['{We} tried the {dishes}, and everything was excellent.', 'Had the {dishes} and loved all of it.', 'The {dishes} were fantastic.'],
  },
  4: {
    one: ['The {dishes} was really good.', 'Tried the {dishes} and enjoyed it.', 'The {dishes} was well made.'],
    many: ['{We} tried the {dishes}, and all of it was really good.', 'Had the {dishes} and enjoyed everything.', 'The {dishes} were really good.'],
  },
};

const HIGHLIGHT_LINES = {
  coffee: [
    'The coffee is seriously good, you can tell they take it seriously.',
    'Proper coffee, strong and smooth.',
    'Some of the best coffee in Gandhinagar.',
  ],
  food: [
    'The food was fresh and full of flavour.',
    'Food was better than I expected from a café.',
    'The food tasted fresh and was nicely presented.',
  ],
  ambience: [
    'The place looks beautiful, especially in the evening with all the lights on.',
    'Lovely ambience and comfortable seating.',
    'The interiors and the overall vibe are really well done.',
  ],
  service: [
    'Staff were friendly and quick, and the service felt warm.',
    'Service was great and the team was really welcoming.',
    'The staff were attentive without being pushy.',
  ],
  music: [
    'The live music made the evening even better.',
    'Loved the live music, it really sets the mood.',
    'Great live music and a fun crowd.',
  ],
  latenight: [
    'Love that it is open till 3 AM, perfect for late-night plans.',
    'One of the few good places open this late in Gandhinagar.',
    'Perfect for a late-night coffee run.',
  ],
  outdoor: [
    'The outdoor seating is a great place to sit and chat.',
    'Loved sitting outside, the open-air seating is lovely.',
    'The outdoor area is perfect on a pleasant evening.',
  ],
  value: [
    'Prices are fair for the quality you get.',
    'Good value for money.',
    'Worth every rupee.',
  ],
};

const CLOSERS = {
  5: ['Will definitely be back!', 'Highly recommend it.', 'Already planning my next visit.', 'An absolute must-visit.'],
  4: ['Would recommend.', 'Will be back for sure.', 'Worth a visit.', 'Looking forward to coming back.'],
};

const GENERIC = {
  5: ['Great drinks, great vibe.', 'Everything about the visit was great.'],
  4: ['Good drinks and a nice vibe.', 'Overall a really good experience.'],
};

// Small deterministic PRNG so the same seed gives the same draft.
function random(seed) {
  let t = seed + 0x6d2b79f5;
  return () => {
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    t = (t + Math.imul(t ^ (t >>> 14), t | 71)) >>> 0;
    t = (t ^ (t >>> 14)) >>> 0;
    return (t >>> 0) / 4294967296;
  };
}

function joinList(items) {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;
}

export function writeReview({ rating, dishes = [], highlights = [], company = null, seed = 0 }) {
  const rand = random(seed);
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const tier = rating >= 5 ? 5 : 4;
  const we = company && company !== 'solo' ? 'We' : 'I';

  const sentences = [pick(OPENERS[company] ?? OPENERS.none)];

  if (dishes.length) {
    const plural = dishes.length > 1 || dishes[0].plural;
    const line = pick(DISH_LINES[tier][plural ? 'many' : 'one']);
    sentences.push(line.replace('{dishes}', joinList(dishes.map((d) => d.phrase))).replace('{We}', we));
  }

  const shuffled = [...highlights].sort(() => rand() - 0.5);
  shuffled.forEach((id) => HIGHLIGHT_LINES[id] && sentences.push(pick(HIGHLIGHT_LINES[id])));

  if (!dishes.length && !highlights.length) sentences.push(pick(GENERIC[tier]));
  sentences.push(pick(CLOSERS[tier]));

  return sentences.join(' ');
}
