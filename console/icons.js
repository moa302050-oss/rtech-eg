/* R-TECH console icon set — one family, drawn inline, nothing borrowed at runtime.
   24x24 box, 1.6 stroke, round caps and joins. Same family as v24/icons.js, so a
   console icon and an app icon sit together without a seam. No emoji anywhere.

   Two ways to use it:
     import { icon } from '../console/icons.js';   icon('publish')  -> svg string
     <a data-icon="today">…</a>                     hydrate()        -> svg prepended
*/
const s = (d) =>
  `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" ` +
  `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${d}</svg>`;

export const ICONS = {
  /* the console's own moves */
  today: s('<circle cx="12" cy="12" r="4"/><path d="M12 2.6v2.2M12 19.2v2.2M4.4 4.4l1.6 1.6M18 18l1.6 1.6M2.6 12h2.2M19.2 12h2.2M4.4 19.6l1.6-1.6M18 6l1.6-1.6"/>'),
  review: s('<path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/>'),
  clients: s('<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.9-3.4 3.6-5.2 7-5.2s6.1 1.8 7 5.2"/>'),
  viewings: s('<rect x="3.4" y="5.4" width="17.2" height="15.2" rx="3.2"/><path d="M8 3.2v4M16 3.2v4M3.4 10.6h17.2"/>'),
  add: s('<path d="M12 5v14M5 12h14"/>'),
  publish: s('<path d="M12 16V5M8 9l4-4 4 4"/><path d="M4.5 15.5v3A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5v-3"/>'),
  reject: s('<path d="M6.4 6.4l11.2 11.2M17.6 6.4 6.4 17.6"/>'),
  close: s('<path d="M6.4 6.4l11.2 11.2M17.6 6.4 6.4 17.6"/>'),
  pause: s('<path d="M9 4.6v14.8M15 4.6v14.8"/>'),
  reserve: s('<rect x="4.4" y="10.4" width="15.2" height="10.2" rx="3.2"/><path d="M8 10.4V8a4 4 0 0 1 8 0v2.4"/>'),
  sold: s('<path d="m5 12.5 4.5 4.5L19 7"/>'),
  assign: s('<circle cx="10" cy="8.5" r="3.4"/><path d="M3.5 20c.8-3.3 3.3-5 6.5-5 1 0 2 .2 2.9.5"/><path d="m15.4 17.4 2 2 3.6-3.8"/>'),

  /* ui */
  search: s('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>'),
  filter: s('<path d="M4 6.5h16M7 12h10M10 17.5h4"/>'),
  phone: s('<path d="M6.3 3.4h3.1l1.6 4.1-2.1 1.5a11.4 11.4 0 0 0 6.1 6.1l1.5-2.1 4.1 1.6v3.1a2 2 0 0 1-2.2 2A17.6 17.6 0 0 1 4.3 5.6a2 2 0 0 1 2-2.2Z"/>'),
  mail: s('<rect x="2.8" y="5.4" width="18.4" height="13.2" rx="3.2"/><path d="m4.2 8.2 7.8 5.4 7.8-5.4"/>'),
  user: s('<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.9-3.4 3.6-5.2 7-5.2s6.1 1.8 7 5.2"/>'),
  unit: s('<path d="M3 20V9l7-4 7 4v11"/><path d="M3 20h18"/><path d="M9.5 20v-5h5v5"/>'),
  home: s('<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M9.5 21v-6h5v6"/>'),
  area: s('<path d="M4 9V4h5M20 15v5h-5"/><path d="M4 4l5 5M20 20l-5-5"/>'),
  bed: s('<path d="M3 18v-6.5h18V18M3 18v2M21 18v2"/><path d="M6.5 11.5V9h5v2.5"/>'),
  bath: s('<path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z"/><path d="M7 12V6.5a2.5 2.5 0 0 1 4.6-1.3"/>'),
  money: s('<rect x="2.8" y="6.4" width="18.4" height="11.2" rx="2.6"/><circle cx="12" cy="12" r="2.6"/><path d="M6.2 9.6v4.8M17.8 9.6v4.8"/>'),
  clock: s('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.6V12l3 1.9"/>'),
  alert: s('<path d="M12 4.4 3.6 19.6h16.8z"/><path d="M12 10v4M12 17h.01"/>'),
  check: s('<path d="m5 12.5 4.5 4.5L19 7"/>'),
  info: s('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>'),
  help: s('<circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.4a2.3 2.3 0 1 1 3.2 2.2c-.7.4-1 .9-1 1.9"/><path d="M12 17h.01"/>'),
  shield: s('<path d="M12 3.5 19 6v6c0 4.2-3 7.6-7 8.8-4-1.2-7-4.6-7-8.8V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>'),
  pen: s('<path d="M4 20h4.2L20 8.2 15.8 4 4 15.8V20Z"/><path d="m14.4 5.4 4.2 4.2"/>'),
  /* direction-carrying: chev points right, chevL points left. In RTL "next" is chevL and "back" is chev. */
  chev: s('<path d="m9 5 7 7-7 7"/>'),
  chevL: s('<path d="m15 5-7 7 7 7"/>'),
  chevD: s('<path d="m5 9 7 7 7-7"/>'),
};

/** One icon as an inline svg string. Unknown names return nothing, never a placeholder. */
export function icon(name, cls) {
  const svg = ICONS[name];
  if (!svg) return '';
  return cls ? svg.replace('class="i"', `class="i ${cls}"`) : svg;
}

/** Fill every [data-icon] in the document (or a subtree) with its svg. */
export function hydrate(root = document) {
  for (const el of root.querySelectorAll('[data-icon]')) {
    if (el.querySelector('svg.i')) continue;
    el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon));
  }
}

export default ICONS;
