import { avatarGradient, initials, EMOJI_BG } from './data.js';
import { TransitIcon, TRANSIT_COLORS, Check } from './icons.jsx';

export function Avatar({ person, size = 36, showTransit = false, ring = false }) {
  const [a, b] = avatarGradient(person.id);
  const bg = person.avatar
    ? EMOJI_BG[person.id.length % EMOJI_BG.length]
    : `linear-gradient(180deg, ${a}, ${b})`;
  return (
    <div className={'avatar' + (ring ? ' ring' : '')} style={{ width: size, height: size, background: bg, fontSize: person.avatar ? size * 0.58 : size * 0.38 }}>
      {person.avatar || initials(person.name)}
      {showTransit && person.transit && (
        <span className="transit-badge" style={{ background: TRANSIT_COLORS[person.transit.mode], width: size * 0.44, height: size * 0.44 }}>
          <TransitIcon mode={person.transit.mode} size={size * 0.27} />
        </span>
      )}
    </div>
  );
}

export function TagPill({ tag, small }) {
  return (
    <span className={'tag-pill' + (small ? ' small' : '')} style={{ color: shade(tag.color), background: tint(tag.color) }}>
      {tag.event && <ClockMini />}
      {tag.name}
    </span>
  );
}

const ClockMini = () => (
  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" style={{ marginRight: 3 }}>
    <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
  </svg>
);

export function Toggle({ on, onChange, label }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} className={'toggle' + (on ? ' on' : '')} onClick={() => onChange(!on)}>
      <span />
    </button>
  );
}

export function Segmented({ value, options, onChange }) {
  return (
    <div className="segmented" role="radiogroup">
      {options.map((o) => (
        <button key={o.value} role="radio" aria-checked={value === o.value} className={value === o.value ? 'active' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function CheckCircle({ on, color = '#0A84FF' }) {
  return (
    <span className={'check-circle' + (on ? ' on' : '')} style={on ? { background: color, borderColor: color } : undefined}>
      {on && <Check size={12} stroke="#fff" sw={3} />}
    </span>
  );
}

// Highlight the part of `text` that matches `q` (case-insensitive) in bold.
export function Highlight({ text, q }) {
  if (!q) return text;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return text;
  return (<>{text.slice(0, i)}<b className="hl">{text.slice(i, i + q.length)}</b>{text.slice(i + q.length)}</>);
}

// Colour helpers for tag pills
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const tint = (hex) => { const [r, g, b] = hexToRgb(hex); return `rgba(${r},${g},${b},0.14)`; };
export const shade = (hex) => {
  const [r, g, b] = hexToRgb(hex);
  const k = hex.toUpperCase() === '#FFCC00' ? 0.55 : 0.78;
  return `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)})`;
};
