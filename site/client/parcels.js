// Parcel borders draw themselves from left to right.

import { onScreen } from './runtime.js';

export function mount(figure) {
  const stage = figure.querySelector('.stage');
  onScreen(figure, (on) => { if (on) stage.classList.add('drawn'); }, .5);
}
