// Per-device conveniences for the /menu hub: the guest's phone number and their last
// known stamp count, so the page can show progress without loading Firestore.
// Firestore stays the source of truth; losing this just means re-entering the number.
const PHONE_KEY = 'threeoclock:rewards-phone';
const STAMPS_KEY = 'threeoclock:rewards-stamps';

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, String(value));
  } catch {
    // Private mode or blocked storage.
  }
}

export const getSavedPhone = () => read(PHONE_KEY);
export const savePhone = (phone) => write(PHONE_KEY, phone);

export function getCachedStamps() {
  const value = read(STAMPS_KEY);
  return value === null || !read(PHONE_KEY) ? null : Number(value);
}

export const cacheStamps = (stamps) => write(STAMPS_KEY, stamps);
