// Small inline SVG icons (SF Symbols-style) so the prototype has no external assets.
const S = ({ children, size = 16, stroke = 'currentColor', fill = 'none', sw = 2, vb = '0 0 24 24', style }) => (
  <svg width={size} height={size} viewBox={vb} fill={fill} stroke={stroke} strokeWidth={sw}
    strokeLinecap="round" strokeLinejoin="round" style={style} aria-hidden="true">{children}</svg>
);

export const Search = (p) => <S {...p}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></S>;
export const Sort = (p) => <S {...p}><path d="M7 4v16M7 4 3.5 7.5M7 4l3.5 3.5M17 20V4m0 16-3.5-3.5M17 20l3.5-3.5" /></S>;
export const Chevron = (p) => <S {...p}><path d="m9 6 6 6-6 6" /></S>;
export const ChevronDown = (p) => <S {...p}><path d="m6 9 6 6 6-6" /></S>;
export const Back = (p) => <S {...p}><path d="m15 5-7 7 7 7" /></S>;
export const Plus = (p) => <S {...p}><path d="M12 5v14M5 12h14" /></S>;
export const Check = (p) => <S {...p}><path d="m5 12 5 5 9-10" /></S>;
export const X = (p) => <S {...p}><path d="M6 6l12 12M18 6 6 18" /></S>;
export const Sliders = (p) => <S {...p}><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></S>;
export const Clock = (p) => <S {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></S>;
export const Location = (p) => <S {...p}><path d="M3 11 21 3l-8 18-2-8z" /></S>;
export const Alpha = (p) => <S {...p}><path d="M4 18 7.5 6 11 18M5.2 14h4.6M15 6h5l-5 12h5" /></S>;
export const Lines = (p) => <S {...p}><path d="M4 7h16M4 12h16M4 17h16" /></S>;
export const Pause = (p) => <S {...p}><path d="M9 6v12M15 6v12" /></S>;
export const EyeOff = (p) => <S {...p}><path d="M3 3l18 18M10.6 6.1A9.7 9.7 0 0 1 12 6c5 0 9 6 9 6a16 16 0 0 1-2.6 3.2M6.6 7.6C4.4 9.1 3 12 3 12s4 6 9 6a8.6 8.6 0 0 0 4-1" /><path d="M9.9 10a3 3 0 0 0 4.1 4.1" /></S>;
export const Target = (p) => <S {...p}><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" /></S>;
export const Bell = (p) => <S {...p}><path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 21h4" /></S>;
export const Tag = (p) => <S {...p}><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8.5" r="1.3" /></S>;
export const Lock = (p) => <S {...p}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></S>;
export const Phone = (p) => <S {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></S>;
export const Car = (p) => <S {...p}><path d="M5 16v3M19 16v3M3 16h18v-4l-2-5H5l-2 5z" /><circle cx="7.5" cy="12.5" r=".8" /><circle cx="16.5" cy="12.5" r=".8" /></S>;
export const Directions = (p) => <S {...p}><path d="M12 2 22 12 12 22 2 12z" /><path d="M9 14v-3h5M12 8.5l2.5 2.5L12 13.5" /></S>;
export const Info = (p) => <S {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></S>;

// Transportation glyphs, drawn filled for the small badges.
export const TransitIcon = ({ mode, size = 10 }) => {
  const common = { size, stroke: '#fff', sw: 2.4 };
  switch (mode) {
    case 'walk':
      return <S {...common}><circle cx="13" cy="4" r="1.6" fill="#fff" /><path d="m10 21 2.5-6.5L15 17v4M9 12l2-4.5 4 1.5 2 3M11.5 8 10 14" /></S>;
    case 'car':
      return <S {...common}><path d="M4 16v3M20 16v3M3 16h18v-4l-2-5H5l-2 5z" /></S>;
    case 'bus':
      return <S {...common}><rect x="5" y="3" width="14" height="15" rx="2" /><path d="M5 11h14M8 18v3M16 18v3" /></S>;
    case 'train':
      return <S {...common}><rect x="6" y="3" width="12" height="14" rx="3" /><path d="M6 11h12M8 21l2-4M16 21l-2-4" /></S>;
    case 'bike':
      return <S {...common}><circle cx="6" cy="16" r="3.5" /><circle cx="18" cy="16" r="3.5" /><path d="M6 16 10 8h5l3 8M10 8 12 16" /></S>;
    default:
      return null;
  }
};

export const TRANSIT_COLORS = { walk: '#34C759', car: '#0A84FF', bus: '#FF9F0A', train: '#5E5CE6', bike: '#30B0C7' };
