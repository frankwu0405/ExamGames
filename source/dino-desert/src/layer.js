// The open ride area of one layer (being built).
import { card } from './engine/core.js';
export async function runLayer(L, sv, { onLeave }) {
  await card({ kick: L.name, title: 'Coming next', text: 'The ride area for this layer is the next build step.', go: 'To the map' });
  onLeave && onLeave();
}
