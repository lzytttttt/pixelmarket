// Transient toast messages.
import { session } from '../game/session.js';
import { $ } from './dom.js';
export function notice(s,d=2.7){$('toast').textContent=s;$('toast').classList.add('visible');session.toastEnd=performance.now()+1000*d}
