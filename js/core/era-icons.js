/* Select the pre-rendered PNG for the active desktop. */
import { NS } from './ns.js';
import { Assets } from './assets.js';

var aliases = {
  'ic-mine': 'ic-mines', 'ic-minesweeper': 'ic-mines',
  'ic-achievements': 'ic-trophy', 'ic-media': 'ic-music', 'ic-player': 'ic-music',
  'ic-calculator': 'ic-calc'
};
function era() {
  var match = /era-(classic|aero|metro|nova)/.exec(document.body.className);
  return match ? match[1] : 'classic';
}
function data(name, size, edition) {
  var sheets = Assets.icons;
  var sheet = sheets[edition || era()] || sheets.classic;
  var icon = sheet[aliases[name] || name];
  if (!icon) return null;
  return (size || 32) <= 16 ? icon.s16 : size >= 40 ? icon.s64 : icon.s32;
}
NS.EraIcons = { data: data, era: era };

export const EraIcons = NS.EraIcons;
