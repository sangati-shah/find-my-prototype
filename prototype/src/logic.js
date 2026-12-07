import { PEOPLE } from './data.js';

export const byId = Object.fromEntries(PEOPLE.map((p) => [p.id, p]));

// "Most private setting wins" across every tag a person has.
export function effectiveSharing(personId, tags) {
  const mine = tags.filter((t) => t.members.includes(personId));
  const paused = mine.filter((t) => t.settings.paused);
  const approx = mine.filter((t) => t.settings.precision === 'approximate');
  const hidden = mine.filter((t) => t.settings.hideOnMap);
  let level = 'precise', source = [];
  if (paused.length) { level = 'paused'; source = paused; }
  else if (approx.length) { level = 'approximate'; source = approx; }
  const noTransit = mine.filter((t) => t.settings.shareTransit === false);
  return { level, source, tags: mine, hidden: hidden.length > 0, hiddenBy: hidden, transitHidden: noTransit.length > 0, noTransit };
}

