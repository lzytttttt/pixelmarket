export const storageKey = 'yingwan.market.story.1';

export const initial = () => ({
  money: 36,
  cake: false,
  flower: false,
  drum: false,
  end: false,
  fish: false,
  cat: false,
  dye: false,
  met: [],
  meals: [],
  wish: '',
  helped: [],
  visits: [],
  day: 980,
  ride: false,
  terrain: { version: 1, cells: {} },
});

export const store = { state: initial(), saved: false };

function loadState() {
  try {
    const old = JSON.parse(localStorage.getItem(storageKey));
    if (old && Array.isArray(old.meals) && Array.isArray(old.met)) Object.assign(store.state, old);
  } catch (_) {
    // Private mode / disabled storage: keep the fresh-session defaults.
  }
  if (!['白茉莉', '金盏花', '红睡莲'].includes(store.state.wish)) store.state.wish = '';
}
loadState();

export function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(store.state));
    store.saved = true;
  } catch (_) {
    store.saved = false;
  }
}

export function resetState() {
  store.state = initial();
  store.state.wish = '';
}

export const progress = () => +store.state.cake + +store.state.flower + +store.state.drum;
export const questIDs = ['cake', 'flower', 'drum', 'elder'];
export const taskName = ['椰壳盏', '花环', '鼓火', '归潮夜'];
