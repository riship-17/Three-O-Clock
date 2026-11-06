// Everything the /menu guest hub needs that isn't Firestore: links, reward settings,
// bestsellers and the review helper's chips. Kept free of heavy imports so the menu page
// can load it eagerly.

export const GOLD = '#DBA554';
export const LOGO_URL = 'https://ik.imagekit.io/zvgp583fb/logo-footer_tudjvn.webp';
export const INSTAGRAM_URL = 'https://www.instagram.com/threeoclock_gandhinagar/';
export const WHATSAPP_NUMBER = '919898947333';

// Opens Google's "write a review" box for Three o'clock (Place ID from Google's Place ID Finder).
export const GOOGLE_PLACE_ID = 'ChIJ9RUACgCBXjkR_qC8IxjMqQA';
export const GOOGLE_REVIEW_URL = `https://search.google.com/local/writereview?placeid=${GOOGLE_PLACE_ID}`;

export const REWARD_GOAL = 6; // keep in sync with rewardGoal() in firestore.rules
export const REWARD_TEXT = 'a free drink on us';

// ★ Best sellers as marked on the printed menu. `page` is the 0-based menu page to jump to.
export const MUST_TRY = [
  { name: 'Vietnamese Coffee with Milk', kind: 'Iced Vietnamese coffee', price: 'from ₹240', page: 3 },
  { name: 'Vietnamese Coconut Coffee', kind: 'Coffee frappe', price: '₹365', page: 3 },
  { name: 'Boba Cheese Latte', kind: 'Iced espresso', price: '₹315', page: 3 },
  { name: 'Caramel Latte', kind: 'Iced espresso', price: '₹315', page: 3 },
  { name: 'Vanilla Oatmilk Matcha', kind: 'Matcha', price: '₹420', page: 3 },
  { name: 'Jasmine Oolong Milk Tea', kind: 'Milk tea · hot or iced', price: 'from ₹315', page: 4 },
  { name: 'Taro Milk Tea', kind: 'Milk tea', price: 'from ₹260', page: 4 },
  { name: 'Oolong Tea & Cheese Foam', kind: 'Cheese foam tea', price: 'from ₹315', page: 4 },
  { name: 'Black Currant & Cheese Foam', kind: 'Cheese foam tea', price: 'from ₹315', page: 4 },
  { name: 'Salted Plum Orange Tea', kind: 'Fruit tea', price: '₹365', page: 4 },
  { name: 'Oolong Pandan Tea', kind: 'Fresh tea', price: '₹365', page: 4 },
];

export const SIGNATURE = { name: 'Signature Collection', kind: '12 handcrafted drinks', price: 'all ₹350', page: 10 };

// Review helper chips. `phrase` is how the item reads inside a sentence; `plural` picks
// "were" over "was".
export const REVIEW_DISHES = [
  { label: 'Vietnamese Coffee', phrase: 'Vietnamese coffee' },
  { label: 'Salted Coffee', phrase: 'salted coffee' },
  { label: 'Coconut Coffee', phrase: 'coconut coffee' },
  { label: 'Caramel Latte', phrase: 'caramel latte' },
  { label: 'Boba Cheese Latte', phrase: 'boba cheese latte' },
  { label: 'Matcha', phrase: 'matcha' },
  { label: 'Milk Tea', phrase: 'milk tea' },
  { label: 'Cheese Foam Tea', phrase: 'cheese foam tea' },
  { label: 'Fruit Tea', phrase: 'fruit tea' },
  { label: 'Signature Drinks', phrase: 'signature drinks', plural: true },
  { label: 'Shake', phrase: 'shake' },
  { label: 'Mojito', phrase: 'mojito' },
  { label: 'Neapolitan Pizza', phrase: 'Neapolitan pizza' },
  { label: 'Pasta', phrase: 'pasta' },
  { label: 'Sandwich', phrase: 'sandwich' },
  { label: 'Sourdough Toast', phrase: 'sourdough toast' },
  { label: 'Nachos', phrase: 'nachos', plural: true },
  { label: 'Fries', phrase: 'fries', plural: true },
  { label: 'Dessert', phrase: 'dessert' },
];

export const REVIEW_HIGHLIGHTS = [
  { id: 'coffee', label: 'Coffee' },
  { id: 'food', label: 'Food' },
  { id: 'ambience', label: 'Ambience' },
  { id: 'service', label: 'Service' },
  { id: 'music', label: 'Live music' },
  { id: 'latenight', label: 'Open late' },
  { id: 'outdoor', label: 'Outdoor seating' },
  { id: 'value', label: 'Value' },
];

export const REVIEW_COMPANY = [
  { id: 'friends', label: 'Friends' },
  { id: 'date', label: 'Date' },
  { id: 'family', label: 'Family' },
  { id: 'solo', label: 'Solo' },
  { id: 'work', label: 'Work' },
];

export const FEEDBACK_ISSUES = [
  'Slow service',
  'Drink quality',
  'Food quality',
  'Staff behaviour',
  'Cleanliness',
  'Too noisy',
  'Pricing',
];
