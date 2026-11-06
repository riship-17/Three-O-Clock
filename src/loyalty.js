import {
  getFirestore,
  connectFirestoreEmulator,
  doc,
  collection,
  getDoc,
  setDoc,
  deleteDoc,
  writeBatch,
  increment,
  serverTimestamp,
} from 'firebase/firestore';
import app from './firebase';
import { REWARD_GOAL } from './components/menu-hub/config';

// Rewards card + reminders for the table QR page. Imported lazily so the Firestore SDK
// only loads when a guest opens Rewards or Treats. Access rules: /firestore.rules.
const db = getFirestore(app);
// `VITE_FIRESTORE_EMULATOR=1 npm run dev` with `firebase emulators:start --only firestore`.
if (import.meta.env.DEV && import.meta.env.VITE_FIRESTORE_EMULATOR) connectFirestoreEmulator(db, '127.0.0.1', 8080);

// Accepts "+91 98989 47333", "098989-47333", etc. Returns the 10-digit number or null.
export function normalizePhone(input) {
  const digits = String(input).replace(/\D/g, '');
  const phone = digits.length > 10 ? digits.slice(-10) : digits;
  return /^[6-9]\d{9}$/.test(phone) ? phone : null;
}

const cardRef = (phone) => doc(db, 'loyalty', phone);

// Loads the guest's card, creating an empty one on their first visit.
export async function getCard(phone) {
  const snap = await getDoc(cardRef(phone));
  if (snap.exists()) return snap.data();

  const card = { stamps: 0, totalVisits: 0, rewardsRedeemed: 0, lastEventId: '' };
  try {
    await setDoc(cardRef(phone), { ...card, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    return card;
  } catch (err) {
    // A parallel request (double tap, React StrictMode) created the card first, so this
    // write was treated as an update and refused. Use the card that now exists.
    if (err?.code !== 'permission-denied') throw err;
    const retry = await getDoc(cardRef(phone));
    if (!retry.exists()) throw err;
    return retry.data();
  }
}

// Staff-only: add a stamp or redeem a full card. The rules reject the whole batch
// unless the PIN matches config/staff, which surfaces as `permission-denied`.
async function recordEvent(phone, type, pin) {
  const ref = cardRef(phone);
  const eventRef = doc(collection(ref, 'events'));
  const change =
    type === 'stamp'
      ? { stamps: increment(1), totalVisits: increment(1) }
      : { stamps: increment(-REWARD_GOAL), rewardsRedeemed: increment(1) };

  const batch = writeBatch(db);
  batch.set(eventRef, { type, pin, createdAt: serverTimestamp() });
  batch.update(ref, { ...change, lastEventId: eventRef.id, updatedAt: serverTimestamp() });
  await batch.commit();
  return getCard(phone);
}

export const addStamp = (phone, pin) => recordEvent(phone, 'stamp', pin);
export const redeemReward = (phone, pin) => recordEvent(phone, 'redeem', pin);

// birthday / anniversary are "MM-DD" or "" (no year needed for a reminder).
export function saveReminders(phone, { name, birthday, anniversary }) {
  return setDoc(doc(db, 'reminders', phone), {
    name: name.trim().slice(0, 60),
    birthday,
    anniversary,
    consent: true,
    updatedAt: serverTimestamp(),
  });
}

export function removeReminders(phone) {
  return deleteDoc(doc(db, 'reminders', phone));
}
