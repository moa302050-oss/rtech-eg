/* R-TECH console — the state every list needs and nobody wants to see twice.
   One empty block: an icon, a line that says what is missing, and a quiet line
   that says what will appear here. Arabic first, English under it. */
import { icon } from './icons.js';

export function emptyState({ glyph = 'info', title, en, note, noteEn }) {
  return `<div class="empty">
    <span class="empty-icon">${icon(glyph)}</span>
    <p class="empty-title">${title}</p>
    ${en ? `<small>${en}</small>` : ''}
    ${note ? `<p class="empty-note">${note}</p>` : ''}
    ${noteEn ? `<p class="empty-note"><small>${noteEn}</small></p>` : ''}
  </div>`;
}

/* the same idea, one line tall, for a section that sits among sections that do have rows */
export function emptyLine(text, en) {
  return `<p class="empty-line">${icon('check')}<span>${text}${en ? `<small>${en}</small>` : ''}</span></p>`;
}
