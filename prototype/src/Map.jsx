import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ME } from './data.js';
import { Avatar } from './components.jsx';

const SCREEN_H = 844;
const TOP = 58; // below the status bar
const PAD = 36;

// A real, pannable / zoomable street map (OpenStreetMap tiles via Leaflet).
// People are Leaflet markers whose contents are rendered by React through portals.
export default function MapView({ people, fitPeople, visibleBottom, focusId, onSelect, recenterKey }) {
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const markers = useRef(new Map()); // id -> L.Marker
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const [els, setEls] = useState({}); // id -> marker DOM element (portal target)

  // create the map once
  useEffect(() => {
    const map = L.map(boxRef.current, {
      zoomControl: false,
      fadeAnimation: false,
      attributionControl: false,
      zoomSnap: 0.25,
      minZoom: 8,
      maxZoom: 17,
      center: [ME.lat, ME.lng],
      zoom: 11,
    });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
    L.control.attribution({ position: 'topleft', prefix: false })
      .addAttribution('© <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a>')
      .addTo(map);
    L.marker([ME.lat, ME.lng], {
      icon: L.divIcon({ className: 'me-icon', html: '<span class="me-dot"></span>', iconSize: [0, 0] }),
      interactive: false, zIndexOffset: -100,
    }).addTo(map);
    mapRef.current = map;
    if (import.meta.env.DEV) window.__map = map; // debugging aid
    return () => { map.remove(); mapRef.current = null; markers.current.clear(); };
  }, []);

  // keep one marker per visible person
  useEffect(() => {
    const map = mapRef.current; if (!map) return;
    const want = new Set(people.map((p) => p.id));
    let changed = false;
    for (const [id, m] of markers.current) {
      if (!want.has(id)) { m.remove(); markers.current.delete(id); changed = true; }
    }
    for (const p of people) {
      if (markers.current.has(p.id)) continue;
      const m = L.marker([p.lat, p.lng], {
        icon: L.divIcon({ className: 'pin-icon', html: '', iconSize: [0, 0] }),
        title: p.name, keyboard: true,
      }).addTo(map);
      m.on('click', () => onSelectRef.current(p.id));
      markers.current.set(p.id, m);
      changed = true;
    }
    if (changed) {
      const next = {};
      for (const [id, m] of markers.current) next[id] = m.getElement();
      setEls(next);
    }
  }, [people]);

  // raise the focused pin above the others
  useEffect(() => {
    for (const [id, m] of markers.current) m.setZIndexOffset(id === focusId ? 1000 : 0);
  }, [focusId, els]);

  // frame the right people whenever the filter, the sheet height or the focus changes
  const fitKey = fitPeople.map((p) => p.id).join(',');
  useEffect(() => {
    const map = mapRef.current; if (!map) return;
    if (visibleBottom < 200) return; // sheet covers the map; leave the view alone
    const focus = focusId && people.find((p) => p.id === focusId);
    if (focus) {
      const z = Math.max(map.getZoom(), 14);
      // centre the pin in the strip of map above the sheet, not the whole screen
      const visibleMid = (TOP + visibleBottom) / 2;
      const pt = map.project([focus.lat, focus.lng], z).add([0, SCREEN_H / 2 - visibleMid]);
      const c = map.unproject(pt, z);
      if (document.hidden) map.setView(c, z, { animate: false }); else map.flyTo(c, z, { duration: 0.6 });
      return;
    }
    const pts = [[ME.lat, ME.lng], ...fitPeople.map((p) => [p.lat, p.lng])];
    const opts = {
      paddingTopLeft: [PAD, TOP + PAD],
      paddingBottomRight: [PAD, SCREEN_H - visibleBottom + PAD],
      maxZoom: 14,
    };
    // flyTo needs animation frames; background tabs don't get any, so jump instead
    if (document.hidden) map.fitBounds(L.latLngBounds(pts), { ...opts, animate: false });
    else map.flyToBounds(L.latLngBounds(pts), { ...opts, duration: 0.6 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey, visibleBottom, focusId, recenterKey]);

  return (
    <div className="map" ref={boxRef} aria-label="Map of people">
      {people.map((p) => els[p.id] && createPortal(
        <div className={'pin' + (focusId === p.id ? ' focused' : '')}>
          <Avatar person={p} size={focusId === p.id ? 48 : 36} showTransit ring />
        </div>,
        els[p.id],
        p.id,
      ))}
    </div>
  );
}
