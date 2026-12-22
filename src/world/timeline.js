// Shared show-clock helpers. `shows` only stores when each south-bank performance was triggered.
import { t } from '../core/clock.js';
import { shows } from './registries.js';
export function age(id){return shows[id]==null?1e5:t-shows[id]}
