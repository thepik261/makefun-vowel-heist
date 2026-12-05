// Vowel Heist input: mouse clicks on the vowel tiles, vault words and
// buttons, plus the keyboard (A E I O U to guess, H for a hint, F for the
// Forge, 1-9 to pick vault words, Enter to advance or start).
// Every handler hands the action to main.js, which owns the game state.
import { VOWELS } from './words.js';

/**
 * Wire the tiles, buttons and keyboard. `actions` is what main.js does:
 * guess(letter), hint(), next(), start(), again(), toggleForge(),
 * pickVault(word), fuse().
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
  els.forgeBtn.addEventListener('click', () => actions.toggleForge());
  els.forgeClose.addEventListener('click', () => actions.toggleForge());
  els.fuseBtn.addEventListener('click', () => actions.fuse());
  const pickFrom = (event) => {
    const chip = event.target.closest('[data-word]');
    if (chip) actions.pickVault(chip.dataset.word);
  };
  els.vaultRow.addEventListener('click', pickFrom);
  els.forgeVault.addEventListener('click', pickFrom);

  document.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toUpperCase();
    if (VOWELS.includes(key)) {
      actions.guess(key);
    } else if (key === 'H') {
      actions.hint();
    } else if (key === 'F') {
      actions.toggleForge();
    } else if (key >= '1' && key <= '9') {
      actions.pickVaultIndex(Number(key) - 1);
    } else if (key === 'ENTER') {
      actions.advance();
    }
  });
}
