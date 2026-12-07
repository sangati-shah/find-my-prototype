// Mock data for the prototype. Names, places and tags follow the Figma prototypes.

// Real latitude / longitude for each city.
export const PLACES = {
  'San Rafael': [37.9735, -122.5311], Sausalito: [37.8591, -122.4853], Richmond: [37.9358, -122.3477],
  Hercules: [38.0172, -122.2886], Vallejo: [38.1041, -122.2566], Concord: [37.9780, -122.0311],
  'Walnut Creek': [37.9101, -122.0652], Berkeley: [37.8716, -122.2727], Oakland: [37.8044, -122.2712],
  Alameda: [37.7652, -122.2416], 'San Francisco': [37.7749, -122.4194], 'Daly City': [37.6879, -122.4702],
  'South San Francisco': [37.6547, -122.4077], 'San Mateo': [37.5630, -122.3255], 'Half Moon Bay': [37.4636, -122.4286],
  'Redwood City': [37.4852, -122.2364], 'Palo Alto': [37.4419, -122.1430], 'Mountain View': [37.3861, -122.0839],
  Sunnyvale: [37.3688, -122.0363], Cupertino: [37.3230, -122.0322], 'San Jose': [37.3382, -121.8863],
  Fremont: [37.5485, -121.9886], 'Union City': [37.5934, -122.0439], Hayward: [37.6688, -122.0808],
  'San Leandro': [37.7249, -122.1561], Milpitas: [37.4323, -121.8996], Pleasanton: [37.6624, -121.8747],
  'Santa Clara': [37.3541, -121.9552], Livermore: [37.6819, -121.7680], 'Los Gatos': [37.2358, -121.9624],
  Tracy: [37.7397, -121.4252], 'Santa Cruz': [36.9741, -122.0308], 'Morgan Hill': [37.1305, -121.6544],
  Burlingame: [37.5779, -122.3481], 'Menlo Park': [37.4530, -122.1817], Novato: [38.1074, -122.5697],
  Pacifica: [37.6138, -122.4869], Emeryville: [37.8313, -122.2852], Millbrae: [37.5985, -122.3872],
};

// transit: mode is one of walk | car | bus | train | bike, or null when stationary
const P = (id, name, city, dx, dy, dist, updated, transit = null, avatar = null) => {
  const [lat, lng] = PLACES[city];
  // dx / dy nudge people apart within a city (dx = east, dy = south)
  return { id, name, city, lat: lat - dy * 0.0012, lng: lng + dx * 0.0015, dist, updated, transit, avatar };
};

export const PEOPLE = [
  P('marcus', 'Marcus Lee', 'San Francisco', 6, -6, 3, 'Now', { mode: 'walk', text: 'Walking · near Yerba Buena' }),
  P('sarah', 'Sarah Kim', 'San Francisco', -12, 8, 4, '3 min. ago', { mode: 'bus', text: 'On Muni 30 · toward Marina' }, '👩🏻'),
  P('elena', 'Elena Rossi', 'San Francisco', 14, 14, 5, 'Now', null, '👩🏽‍🦱'),
  P('aiden', 'Aiden Brooks', 'San Francisco', 18, 30, 6, '22 min. ago', { mode: 'train', text: 'On Caltrain · toward San Jose' }),
  P('theo', 'Theo Nakamura', 'San Francisco', -4, 26, 7, '5 min. ago'),
  P('caleb', 'Caleb Foster', 'San Francisco', 2, -20, 8, '14 min. ago', null, '👨🏼'),
  P('jordan', 'Jordan Alvarez', 'Oakland', 0, 0, 9, '6 min. ago', { mode: 'train', text: 'On BART · toward Downtown Berkeley' }),
  P('santiago', 'Santiago Alvarado', 'Alameda', 0, 0, 10, 'Now'),
  P('amara', 'Amara Johnson', 'Sausalito', 0, 0, 11, 'Now'),
  P('omar', 'Omar Haddad', 'Berkeley', 16, 8, 12, '9 min. ago', { mode: 'bike', text: 'Biking · on Telegraph Ave' }, '👨🏽'),
  P('diya', 'Diya Patel', 'Berkeley', -6, -8, 12, 'Now', null, '👩🏾'),
  P('kristin', 'Kristin Olsen', 'Berkeley', 4, 22, 13, '2 min. ago', null, '👩🏼'),
  P('zara', 'Zara Hussain', 'Richmond', 0, 0, 13, 'Now', null, '🧕🏽'),
  P('lucia', 'Lucia Moreno', 'San Mateo', 0, 0, 17, 'Now', { mode: 'car', text: 'Driving · on US-101 S' }, '👩🏻‍🦰'),
  P('noah', 'Noah Bennett', 'San Rafael', 0, 0, 18, '1 hr. ago'),
  P('ivy', 'Ivy Gutierrez', 'Hayward', 0, 0, 19, '8 min. ago'),
  P('wyatt', 'Wyatt Carter', 'Hercules', 0, 0, 20, '25 min. ago'),
  P('freya', 'Freya Lindqvist', 'Half Moon Bay', 0, 0, 21, 'Now'),
  P('leo', 'Leo Tanaka', 'Walnut Creek', 0, 0, 22, 'Now', { mode: 'car', text: 'Driving · on I-680 N' }),
  P('rafael', 'Rafael Mendes', 'Union City', 0, 0, 23, '11 min. ago'),
  P('ben', 'Ben Cho', 'Concord', 0, 0, 26, '30 min. ago'),
  P('maya', 'Maya Chen', 'Mountain View', -6, -4, 34, 'Now', null, '👩🏻'),
  P('priya', 'Priya Raman', 'Sunnyvale', 0, 0, 36, '4 min. ago', { mode: 'car', text: 'Driving · toward Cupertino' }, '👩🏾‍🦱'),
  P('nina', 'Nina Okafor', 'Cupertino', 0, 0, 38, 'Now', null, '👩🏿'),
  P('grace', 'Grace Sullivan', 'San Jose', 0, 0, 41, '17 min. ago'),
  P('isabel', 'Isabel Garcia', 'Fremont', 0, 0, 29, 'Now', { mode: 'walk', text: 'Walking · near Lake Elizabeth' }),
  P('ryan', 'Ryan Shah', 'Palo Alto', 0, 0, 31, '7 min. ago', { mode: 'bike', text: 'Biking · near Stanford' }),
  // From the Figma "Sorted Alphabetically" frames
  P('ethan', 'Ethan Park', 'San Leandro', 0, 0, 16, '31 min. ago'),
  P('camila', 'Camila Reyes', 'Redwood City', 0, 0, 25, 'Now', null, '👩🏽'),
  P('hannah', 'Hannah Wu', 'Hayward', 8, 6, 19, 'Now'),
  P('bianca', 'Bianca Costa', 'Concord', 8, 6, 26, '55 min. ago'),
  P('julian', 'Julian Okoro', 'Fremont', 8, 6, 30, '3 hr. ago', null, '👨🏿'),
  P('isaac', 'Isaac Goldberg', 'Union City', 8, 6, 23, '2 hr. ago'),
  P('ananya', 'Ananya Iyer', 'Palo Alto', 8, 6, 29, 'Now', null, '👩🏾'),
  P('mei', 'Mei Lin', 'Walnut Creek', 8, 6, 22, 'Now', { mode: 'walk', text: 'Walking · near Broadway Plaza' }),
  P('yuki', 'Yuki Sato', 'Vallejo', 0, 0, 30, 'Now'),
  P('ravi', 'Ravi Shankar', 'Sunnyvale', 8, 6, 36, '4 hr. ago'),
  P('gabriel', 'Gabriel Santos', 'Mountain View', 8, 6, 34, '1 hr. ago'),
  P('rachel', 'Rachel Adler', 'Milpitas', 0, 0, 42, 'Now'),
  P('kofi', 'Kofi Mensah', 'Pleasanton', 0, 0, 33, '42 min. ago', { mode: 'train', text: 'On BART · toward Dublin/Pleasanton' }),
  P('lily', 'Lily Nguyen', 'Santa Clara', 0, 0, 40, 'Now', null, '👩🏻'),
  P('tessa', 'Tessa Whitaker', 'Cupertino', 8, 6, 38, 'Now'),
  P('dev', 'Dev Malhotra', 'Livermore', 0, 0, 40, '18 min. ago'),
  P('andre', 'Andre Silva', 'Los Gatos', 0, 0, 43, '7 min. ago', null, '👨🏽'),
  P('declan', 'Declan Murphy', 'Tracy', 0, 0, 58, 'Now'),
  P('sam', 'Sam Kowalski', 'Santa Cruz', 0, 0, 72, 'Now'),
  P('imani', 'Imani Brooks', 'Morgan Hill', 0, 0, 62, '2 hr. ago', null, '👩🏿'),
  // Extra filler so the list feels like a real address book (50+)
  P('chloe', 'Chloe Martin', 'Burlingame', 0, 0, 15, '12 min. ago'),
  P('felix', 'Felix Wagner', 'Menlo Park', 0, 0, 27, 'Now', { mode: 'bike', text: 'Biking · on Santa Cruz Ave' }),
  P('olivia', 'Olivia Grant', 'Novato', 0, 0, 29, '45 min. ago'),
  P('hugo', 'Hugo Laurent', 'Pacifica', 0, 0, 13, 'Now'),
  P('naomi', 'Naomi Fischer', 'Emeryville', 0, 0, 10, '20 min. ago', null, '👩🏼'),
  P('xavier', 'Xavier Ortiz', 'Millbrae', 0, 0, 14, '1 hr. ago'),
  P('quinn', 'Quinn Harper', 'Oakland', 10, 8, 9, 'Now'),
  P('victor', 'Victor Huang', 'San Francisco', 20, 4, 5, '16 min. ago'),
];

export const ME = { lat: 37.7599, lng: -122.4148 }; // Mission District

export const TAG_COLORS = ['#F2994A', '#34C759', '#AF52DE', '#0A84FF', '#FF375F', '#FFCC00', '#5AC8FA', '#8E8E93'];

export const ALERT_PLACES = ['Home', 'Gates CS Building', 'Klaus Advanced Computing', 'Work', 'Campus Rec Center'];

export const defaultTagSettings = () => ({
  precision: 'precise', // 'precise' | 'approximate'
  shareTransit: true,
  notifyArrive: false,
  notifyLeave: false,
  notifyPlace: 'Home',
  paused: false,
  hideOnMap: false,
});

export const INITIAL_TAGS = [
  { id: 'family', name: 'Family', color: '#F2994A', event: false,
    members: ['ben', 'grace', 'isabel'],
    settings: { ...defaultTagSettings(), notifyArrive: true, notifyPlace: 'Home' } },
  { id: 'roommates', name: 'Roommates', color: '#34C759', event: false,
    members: ['marcus', 'sarah', 'diya'],
    settings: { ...defaultTagSettings(), notifyArrive: true, notifyLeave: true, notifyPlace: 'Home' } },
  { id: 'band', name: 'Marching Band', color: '#AF52DE', event: false,
    members: ['aiden', 'theo', 'jordan', 'omar'],
    settings: { ...defaultTagSettings() } },
  { id: 'cs6750', name: 'CS 6750', color: '#0A84FF', event: false,
    members: ['diya', 'sarah', 'kristin'],
    settings: { ...defaultTagSettings(), notifyArrive: true, notifyPlace: 'Gates CS Building' } },
  { id: 'halloween', name: 'Halloween Party', color: '#FF375F', event: true, ends: 'Sat, Oct 31',
    members: ['marcus', 'leo', 'kristin'],
    settings: { ...defaultTagSettings(), precision: 'approximate' } },
];

// Order people were last viewed in (most recent first) — powers "Recently Viewed".
export const INITIAL_VIEWED = ['diya', 'kristin', 'priya', 'elena', 'marcus', 'jordan', 'maya'];

export const INITIAL_RECENT_SEARCHES = ['Berkeley', 'Diya Patel', 'Kristin', 'Palo Alto'];

export const initials = (name) => name.split(' ').map((w) => w[0]).slice(0, 2).join('');

const AVATAR_GRADIENTS = [
  ['#A7B0D6', '#7F8BB8'], ['#C9A7E0', '#A47CC4'], ['#E7A3C6', '#C976A3'], ['#B7A5E8', '#8F7BCF'],
];
export const avatarGradient = (id) => {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return AVATAR_GRADIENTS[h % AVATAR_GRADIENTS.length];
};
export const EMOJI_BG = ['#DDEBD6', '#DCE6F5', '#F7E1D3', '#F3DDE8'];
