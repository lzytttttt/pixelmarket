
import { chime } from '../audio/audio.js';
import { save, store } from './state.js';
export const coin = (n) => {
  store.state.money += n;
  save();
  if (n > 0) chime();
};
