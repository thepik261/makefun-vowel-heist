// Vowel Heist input: mouse clicks on the vowel tiles and buttons, plus the
// keyboard (A E I O U to guess, H for a hint, Enter to advance or start).
// Every handler hands the guess to main.js, which owns the game state.
import { VOWELS } from './words.js';

/**
 * Wire the tiles, buttons and keyboard. `actions` is what main.js does:
 * guess(letter), hint(), next(), start(), again().
 */
export function bindInput(els, actions) {
  els.tiles.addEventListener('click', (event) => {
    const tile = event.target.closest('[data-vowel]');
    if (tile && !tile.disabled) actions.guess(tile.dataset.vowel);
  });
  els.hint.addEventListener('click', () => actions.hint());
  els.next.addEventListener('click', () => actions.next());
  els.startBtn.addEventListener('click', () => actions.start());
  els.againBtn.addEventListener('click', () => actions.again());

  document.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toUpperCase();
    if (VOWELS.includes(key)) {
      actions.guess(key);
    } else if (key === 'H') {
      actions.hint();
    } else if (key === 'ENTER') {
      actions.advance();
    }
  });
}
