import { useEffect, useMemo, useRef, useState } from 'react';
import { PEOPLE, INITIAL_TAGS, INITIAL_VIEWED, INITIAL_RECENT_SEARCHES } from './data.js';
import MapView from './Map.jsx';
import { effectiveSharing } from './logic.js';
import { PeopleScreen, PersonScreen, PersonTagsScreen, TagsScreen, TagScreen, TagAddPeopleScreen, NewTagScreen, TagPlaceScreen } from './screens.jsx';
import * as I from './icons.jsx';
import { byId } from './logic.js';

// sessionStorage: each new tab / participant starts fresh; a reload keeps progress.
const STORE_KEY = 'findmy-proto-v3';
const store = (() => { try { return window.sessionStorage; } catch { return null; } })();
const PHONE_H = 844;
const DETENTS = { large: 64, medium: 404, small: 700 };

const freshData = () => ({ tags: INITIAL_TAGS, viewed: INITIAL_VIEWED, recentSearches: INITIAL_RECENT_SEARCHES });

function loadData() {
  try {
    const raw = store?.getItem(STORE_KEY);
    if (raw) return { ...freshData(), ...JSON.parse(raw) };
  } catch { /* ignore */ }
  return freshData();
}

export default function App() {
  const [data, setData] = useState(loadData);
  const [stack, setStack] = useState([{ screen: 'people' }]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [query, setQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [sort, setSort] = useState('distance');
  const [detent, setDetent] = useState('medium');
  const [drag, setDrag] = useState(null); // live top while dragging
  const [toast, setToast] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const [recenterKey, setRecenterKey] = useState(0);

  useEffect(() => { try { store?.setItem(STORE_KEY, JSON.stringify(data)); } catch { /* ignore */ } }, [data]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2200); return () => clearTimeout(t); }, [toast]);

  const { tags } = data;
  const bodyRef = useRef(null);
  useEffect(() => { if (bodyRef.current) bodyRef.current.scrollTop = 0; }, [stack]);
  const top = stack[stack.length - 1];

  // ---------- navigation ----------
  const push = (screen, params = {}) => setStack((s) => [...s, { screen, ...params }]);
  const pop = () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  const popTo = (screen) => setStack((s) => { const i = s.map((x) => x.screen).lastIndexOf(screen); return i >= 0 ? s.slice(0, i + 1) : s; });
  const replaceTop = (screen, params = {}) => setStack((s) => [...s.slice(0, -1), { screen, ...params }]);

  const openPerson = (id, fromSearch) => {
    setData((d) => ({
      ...d,
      viewed: [id, ...d.viewed.filter((x) => x !== id)],
      recentSearches: fromSearch && query.trim()
        ? [query.trim(), ...d.recentSearches.filter((x) => x.toLowerCase() !== query.trim().toLowerCase())].slice(0, 5)
        : d.recentSearches,
    }));
    setSearchFocused(false);
    setStack((s) => [...s.filter((x) => x.screen === 'people'), { screen: 'person', id }]);
    setDetent('medium');
  };

  // ---------- tag mutations ----------
  const updateTag = (id, fn) => setData((d) => ({ ...d, tags: d.tags.map((t) => (t.id === id ? fn(t) : t)) }));
  const setTagSetting = (id, key, val) => updateTag(id, (t) => ({ ...t, settings: { ...t.settings, [key]: val } }));
  const toggleMember = (tagId, personId) => updateTag(tagId, (t) => ({
    ...t, members: t.members.includes(personId) ? t.members.filter((m) => m !== personId) : [...t.members, personId],
  }));
  const createTag = (tag) => setData((d) => ({ ...d, tags: [...d.tags, tag] }));
  const deleteTag = (id) => {
    setData((d) => ({ ...d, tags: d.tags.filter((t) => t.id !== id) }));
    setSelectedTags((s) => s.filter((x) => x !== id));
  };

  const toggleFilter = (id) => setSelectedTags((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  // ---------- derived lists ----------
  const filteredPeople = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = PEOPLE.filter((p) => {
      // Multiple tags narrow the list (AND): a person must be in every selected tag.
      if (selectedTags.length && !selectedTags.every((id) => tags.find((t) => t.id === id)?.members.includes(p.id))) return false;
      if (q && !(p.name.toLowerCase().includes(q) || p.city.toLowerCase().includes(q) || (p.transit && p.transit.text.toLowerCase().includes(q)))) return false;
      return true;
    });
    if (sort === 'alpha') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === 'recent') {
      const rank = (p) => { const i = data.viewed.indexOf(p.id); return i < 0 ? 1000 + p.dist : i; };
      list = [...list].sort((a, b) => rank(a) - rank(b));
    } else list = [...list].sort((a, b) => a.dist - b.dist);
    return list;
  }, [query, selectedTags, tags, sort, data.viewed]);

  const mapPeople = useMemo(
    () => filteredPeople.filter((p) => !effectiveSharing(p.id, tags).hidden),
    [filteredPeople, tags],
  );

  // With no filter or search, frame the people nearby (like Find My centring on you);
  // otherwise frame everyone who matches.
  const narrowed = selectedTags.length > 0 || query.trim().length > 0;
  const fitPeople = useMemo(() => (narrowed ? mapPeople : mapPeople.filter((p) => p.dist <= 13)), [narrowed, mapPeople]);

  // ---------- sheet ----------
  const sheetTop = drag ?? DETENTS[detent];
  const focusId = top.screen === 'person' ? top.id : null;
  const dragRef = useRef(null);
  const onGrab = (e) => {
    dragRef.current = { y0: e.clientY, t0: DETENTS[detent], moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    const g = dragRef.current; if (!g) return;
    const scale = phoneScale();
    const dy = (e.clientY - g.y0) / scale;
    if (Math.abs(dy) > 4) g.moved = true;
    setDrag(Math.min(Math.max(g.t0 + dy, DETENTS.large), DETENTS.small));
  };
  const onRelease = () => {
    const g = dragRef.current; dragRef.current = null; if (!g) return;
    if (!g.moved) { // tap on the grabber cycles detents
      setDetent((d) => (d === 'medium' ? 'large' : 'medium'));
    } else {
      const t = drag ?? g.t0;
      const nearest = Object.entries(DETENTS).sort((a, b) => Math.abs(a[1] - t) - Math.abs(b[1] - t))[0][0];
      setDetent(nearest);
    }
    setDrag(null);
  };

  const ctx = {
    data, tags, PEOPLE, byId, push, pop, popTo, replaceTop, openPerson,
    updateTag, setTagSetting, toggleMember, createTag, deleteTag,
    selectedTags, setSelectedTags, toggleFilter, query, setQuery, searchFocused, setSearchFocused,
    sort, setSort, filteredPeople, setDetent, detent, toast: setToast, confirm: setConfirm,
  };

  const screens = {
    people: PeopleScreen, person: PersonScreen, personTags: PersonTagsScreen, tags: TagsScreen,
    tag: TagScreen, tagAdd: TagAddPeopleScreen, newTag: NewTagScreen, tagPlace: TagPlaceScreen,
  };
  const Screen = screens[top.screen];

  const reset = () => {
    try { store?.removeItem(STORE_KEY); } catch { /* ignore */ }
    setData(freshData()); setStack([{ screen: 'people' }]); setSelectedTags([]); setQuery('');
    setSearchFocused(false); setSort('distance'); setDetent('medium');
    setToast('Prototype reset');
  };

  return (
    <div className="page">
      <aside className="side">
        <div className="eyebrow">CS 6750 · Final Prototype</div>
        <h1>Find My People</h1>
        <p className="lede">Search, sort, and personal tags with per-tag location sharing, plus live transit status.</p>
        <h3>Try these tasks</h3>
        <ol>
          <li>You're meeting people in <b>San Francisco</b>. Find out how many of your contacts are there right now.</li>
          <li>You want to see only your <b>roommates</b> and your <b>classmates in CS 6750</b>.</li>
          <li>You're planning a trip. Create a <b>tag</b> for it, add people to it, and set it to share only your <b>approximate</b> location.</li>
          <li><b>Marcus Lee</b> can only see your approximate location. Work out why.</li>
          <li>You want to know how <b>Aiden Brooks</b> is getting around.</li>
          <li>You don't want your <b>Marching Band</b> friends to see how you're traveling. Change that.</li>
        </ol>
        <p className="hint">Drag the map to look around, and scroll or pinch to zoom. Tap a face on the map to open that person; the arrow button recenters. Drag or tap the sheet handle to resize it. Changes last until you close this tab, so each participant gets a fresh start in a new tab; Reset puts everything back.</p>
        <button className="reset" onClick={reset}>Reset prototype</button>
      </aside>

      <div className="phone-wrap">
        <div className="phone" id="phone">
          <div className="screen">
            <MapView people={mapPeople} fitPeople={fitPeople} visibleBottom={DETENTS[detent]} focusId={focusId} recenterKey={recenterKey} onSelect={(id) => openPerson(id)} />

            <div className="status-bar">
              <span>9:41</span>
              <span className="status-icons">
                <svg width="17" height="11" viewBox="0 0 17 11"><g fill="#000"><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="4.5" y="5" width="3" height="6" rx="1" /><rect x="9" y="2.5" width="3" height="8.5" rx="1" /><rect x="13.5" y="0" width="3" height="11" rx="1" /></g></svg>
                <svg width="25" height="12" viewBox="0 0 25 12"><rect x=".5" y=".5" width="21" height="11" rx="3" fill="none" stroke="#000" opacity=".4" /><rect x="2" y="2" width="17" height="8" rx="2" /><rect x="23" y="4" width="1.5" height="4" rx=".7" opacity=".4" /></svg>
              </span>
            </div>
            <div className="island" />

            <div className="map-controls" style={{ opacity: sheetTop < 200 ? 0 : 1 }}>
              <button onClick={() => setToast('Map styles aren’t part of this prototype')} aria-label="Map style"><svg width="18" height="18" viewBox="0 0 24 24" fill="#0A84FF"><path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z" /></svg></button>
              <button onClick={() => { setStack([{ screen: 'people' }]); setDetent('medium'); setRecenterKey((k) => k + 1); }} aria-label="Recenter map"><I.Location size={17} stroke="#0A84FF" /></button>
            </div>

            <section className={'sheet' + (drag != null ? ' dragging' : '')} style={{ transform: `translateY(${sheetTop}px)`, height: PHONE_H - DETENTS.large }}>
              <div className="grabber" onPointerDown={onGrab} onPointerMove={onMove} onPointerUp={onRelease} onPointerCancel={onRelease}>
                <span />
              </div>
              <div className="sheet-body" ref={bodyRef} style={{ height: PHONE_H - sheetTop - 22 }}>
                <Screen ctx={ctx} params={top} key={stack.length + top.screen} />
              </div>
            </section>

            <nav className="tabbar">
              {[['People', <PeopleGlyph key="p" />], ['Devices', <DevicesGlyph key="d" />], ['Items', <ItemsGlyph key="i" />], ['Me', <I.Location key="m" size={22} sw={2.2} />]].map(([label, icon], i) => (
                <button key={label} className={i === 0 ? 'active' : ''} onClick={() => (i === 0 ? (setStack([{ screen: 'people' }]), setDetent('medium')) : setToast(`${label} isn’t part of this prototype`))}>
                  {icon}<span>{label}</span>
                </button>
              ))}
            </nav>
            <div className="home-indicator" />

            {confirm && (
              <div className="scrim" onClick={() => setConfirm(null)}>
                <div className="action-sheet" onClick={(e) => e.stopPropagation()}>
                  <div className="as-group">
                    <div className="as-title">{confirm.title}</div>
                    <button className="danger" onClick={() => { confirm.onConfirm(); setConfirm(null); }}>{confirm.action}</button>
                  </div>
                  <div className="as-group"><button className="cancel" onClick={() => setConfirm(null)}>Cancel</button></div>
                </div>
              </div>
            )}
            {toast && <div className="toast" role="status">{toast}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

function phoneScale() {
  const el = document.getElementById('phone');
  if (!el) return 1;
  return el.getBoundingClientRect().height / PHONE_H;
}

const PeopleGlyph = () => (
  <svg width="26" height="22" viewBox="0 0 26 22" fill="currentColor"><circle cx="8" cy="4.5" r="3.5" /><circle cx="18" cy="4.5" r="3.5" /><path d="M3 10.5h10v5h-2v6H5v-6H3zM13 10.5h10v5h-2v6h-6v-6h-2z" /></svg>
);
const DevicesGlyph = () => (
  <svg width="26" height="22" viewBox="0 0 26 22" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="16" height="11" rx="1.5" /><path d="M1 18h14" /><rect x="18" y="8" width="6" height="11" rx="1.5" fill="#fff" /></svg>
);
const ItemsGlyph = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="currentColor"><circle cx="6" cy="6" r="4.5" /><circle cx="16" cy="6" r="4.5" /><circle cx="6" cy="16" r="4.5" /><circle cx="16" cy="16" r="4.5" /></svg>
);
