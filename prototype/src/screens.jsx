import { useEffect, useRef, useState } from 'react';
import { TAG_COLORS, ALERT_PLACES, defaultTagSettings } from './data.js';
import { effectiveSharing } from './logic.js';
import { Avatar, TagPill, Toggle, Segmented, CheckCircle, Highlight } from './components.jsx';
import * as I from './icons.jsx';

const SORTS = [
  { value: 'distance', label: 'Distance', icon: I.Location },
  { value: 'recent', label: 'Recently Viewed', icon: I.Clock },
  { value: 'alpha', label: 'Alphabetical', icon: I.Alpha },
];

const letterGroups = (people) => {
  const groups = [];
  for (const p of people) {
    const l = p.name[0].toUpperCase();
    if (groups.length && groups[groups.length - 1][0] === l) groups[groups.length - 1][1].push(p);
    else groups.push([l, [p]]);
  }
  return groups;
};

const firstName = (p) => p.name.split(' ')[0];
const joinNames = (names, word) => names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} ${word} ${names[names.length - 1]}`;

function NavBar({ back, onBack, title, right }) {
  return (
    <div className="navbar">
      <div className="nav-left">{back && <button className="link" onClick={onBack}><I.Back size={18} sw={2.6} />{back}</button>}</div>
      <div className="nav-title">{title}</div>
      <div className="nav-right">{right}</div>
    </div>
  );
}

/* ================================================================ People */
export function PeopleScreen({ ctx }) {
  const { tags, filteredPeople, selectedTags, setSelectedTags, toggleFilter, query, setQuery, searchFocused, setSearchFocused, sort, setSort, push, openPerson, setDetent, data } = ctx;
  const [sortOpen, setSortOpen] = useState(false);
  const inputRef = useRef(null);
  const chipsRef = useRef(null);
  // Selected tags jump to the front of the row, so bring the row back to the start.
  useEffect(() => { chipsRef.current?.scrollTo({ left: 0, behavior: 'smooth' }); }, [selectedTags]);
  const q = query.trim();
  const searching = searchFocused || q;

  const selected = selectedTags.map((id) => tags.find((t) => t.id === id)).filter(Boolean);
  const orderedTags = [...selected, ...tags.filter((t) => !selectedTags.includes(t.id))];

  const focusSearch = () => { setSearchFocused(true); setDetent('large'); setSortOpen(false); };
  const cancelSearch = () => { setQuery(''); setSearchFocused(false); inputRef.current?.blur(); setDetent('medium'); };

  let summary = null;
  if (q || selected.length) {
    const n = filteredPeople.length;
    const parts = [`${n} ${n === 1 ? 'person' : 'people'}`];
    if (q) parts[0] += ` in names or places matching “${q}”`;
    if (selected.length) parts.push(`tagged ${joinNames(selected.map((t) => t.name), 'and')}`);
    summary = parts.join(' · ');
  }

  return (
    <div className="screen-pad people">
      {!searching && (
        <div className="people-head">
          <h2>People</h2>
          <button className="circle-btn" onClick={() => ctx.toast('Sharing invites aren’t part of this prototype')} aria-label="Share my location"><I.Plus size={18} sw={2.4} /></button>
        </div>
      )}

      <div className="search-row">
        <label className="search">
          <I.Search size={15} stroke="#8E8E93" sw={2.4} />
          <input ref={inputRef} value={query} placeholder="Search people or places" onFocus={focusSearch}
            onChange={(e) => setQuery(e.target.value)} aria-label="Search people or places"
            onKeyDown={(e) => { if (e.key === 'Escape') cancelSearch(); if (e.key === 'Enter' && filteredPeople.length === 1) openPerson(filteredPeople[0].id, true); }} />
          {query && <button className="clear-x" onClick={() => setQuery('')} aria-label="Clear search"><I.X size={10} stroke="#fff" sw={3.4} /></button>}
        </label>
        {searching
          ? <button className="link cancel" onClick={cancelSearch}>Cancel</button>
          : (
            <div className="sort-wrap">
              <button className="sort-btn" onClick={() => setSortOpen((o) => !o)} aria-haspopup="menu" aria-expanded={sortOpen}>
                <I.Sort size={13} sw={2.4} />{SORTS.find((s) => s.value === sort).label}<I.ChevronDown size={12} sw={2.6} />
              </button>
              {sortOpen && (
                <>
                  <div className="menu-scrim" onClick={() => setSortOpen(false)} />
                  <div className="menu" role="menu">
                    <div className="menu-title">Sort People By</div>
                    {SORTS.map((s) => (
                      <button key={s.value} role="menuitemradio" aria-checked={sort === s.value} className={sort === s.value ? 'on' : ''}
                        onClick={() => { setSort(s.value); setSortOpen(false); }}>
                        <span className="menu-check">{sort === s.value && <I.Check size={14} sw={2.8} />}</span>
                        <span className="menu-label">{s.label}</span>
                        <s.icon size={16} sw={2} />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
      </div>

      <div className="chips" ref={chipsRef} role="group" aria-label="Filter by tag">
        <button className="chip icon" onClick={() => push('tags')} aria-label="Manage tags"><I.Sliders size={16} sw={2.2} /></button>
        <button className={'chip' + (selected.length === 0 ? ' all-on' : '')} onClick={() => setSelectedTags([])}>All</button>
        {orderedTags.map((t) => {
          const on = selectedTags.includes(t.id);
          return (
            <button key={t.id} className={'chip' + (on ? ' on' : '')} style={on ? { background: t.color, borderColor: t.color } : undefined}
              onClick={() => toggleFilter(t.id)} aria-pressed={on}>
              {on ? <I.Check size={12} sw={3} /> : <span className="dot" style={{ background: t.color }} />}
              {t.name}
            </button>
          );
        })}
      </div>

      {summary && (
        <div className="summary">
          <span>{summary}</span>
          {selected.length > 0 && <button className="link small" onClick={() => setSelectedTags([])}>Clear tags</button>}
        </div>
      )}

      {searchFocused && !q && (
        <>
          <div className="section-label flush">Recent Searches</div>
          <div className="recent">
            {data.recentSearches.map((r) => (
              <button key={r} onClick={() => setQuery(r)}><I.Clock size={15} stroke="#8E8E93" />{r}</button>
            ))}
          </div>
          <div className="section-label flush">{selected.length ? 'Tagged People' : 'All People'}</div>
        </>
      )}

      {sort === 'alpha' ? (
        // Contacts-style: one section per starting letter
        letterGroups(filteredPeople).map(([letter, people]) => (
          <section key={letter} aria-label={letter}>
            <div className="letter-head">{letter}</div>
            <ul className="list">
              {people.map((p) => <PersonRow key={p.id} p={p} ctx={ctx} q={q} onClick={() => openPerson(p.id, !!q)} />)}
            </ul>
          </section>
        ))
      ) : (
        <ul className="list">
          {filteredPeople.map((p) => <PersonRow key={p.id} p={p} ctx={ctx} q={q} onClick={() => openPerson(p.id, !!q)} />)}
        </ul>
      )}
      {filteredPeople.length === 0 && (
        <div className="empty">
          <b>No people found</b>
          <span>{selected.length ? 'Try removing a tag filter or ' : 'Try '}searching for a different name or place.</span>
        </div>
      )}
    </div>
  );
}

function PersonRow({ p, ctx, q, onClick }) {
  const eff = effectiveSharing(p.id, ctx.tags);
  const where = `${p.city}, CA`;
  return (
    <li>
      <button className="row person-row" onClick={onClick}>
        <Avatar person={p} size={40} showTransit />
        <div className="row-main">
          <div className="row-title"><Highlight text={p.name} q={q} /></div>
          <div className="row-sub">
            {p.transit && !q
              ? <span className="transit-text" style={{ color: I.TRANSIT_COLORS[p.transit.mode] }}>{p.transit.text}</span>
              : <><Highlight text={where} q={q} /> • {p.updated}</>}
          </div>
          {(eff.tags.length > 0 || eff.level !== 'precise' || eff.hidden) && (
            <div className="row-tags">
              {eff.tags.map((t) => <TagPill key={t.id} tag={t} small />)}
              {eff.level === 'paused' && <span className="status-pill"><I.Pause size={9} sw={3} />Not sharing</span>}
              {eff.level === 'approximate' && <span className="status-pill"><I.Target size={9} sw={3} />Sees approx.</span>}
              {eff.hidden && <span className="status-pill"><I.EyeOff size={9} sw={3} />Hidden on map</span>}
            </div>
          )}
        </div>
        <div className="row-dist">{p.dist} mi</div>
      </button>
    </li>
  );
}

/* ================================================================ Person */
export function PersonScreen({ ctx, params }) {
  const { byId, tags, pop, push, toast } = ctx;
  const p = byId[params.id];
  const eff = effectiveSharing(p.id, tags);
  const fn = firstName(p);
  const alerts = eff.tags.filter((t) => t.settings.notifyArrive || t.settings.notifyLeave);

  const levelText = {
    precise: { t: 'Precise location', d: `${fn} sees exactly where you are.` },
    approximate: { t: 'Approximate location', d: `${fn} sees your general area (about a mile).` },
    paused: { t: 'Sharing paused', d: `${fn} can’t see your location right now.` },
  }[eff.level];

  return (
    <div className="screen-pad">
      <NavBar back="People" onBack={pop} right={<button className="circle-btn sm" onClick={pop} aria-label="Close"><I.X size={13} sw={3} /></button>} />
      <div className="person-hero">
        <Avatar person={p} size={56} showTransit />
        <div>
          <h2>{p.name}</h2>
          <div className="muted">{p.city}, CA · {p.updated} · {p.dist} mi</div>
        </div>
      </div>

      {p.transit && (
        <div className="transit-card" style={{ '--c': I.TRANSIT_COLORS[p.transit.mode] }}>
          <span className="transit-icon"><I.TransitIcon mode={p.transit.mode} size={18} /></span>
          <div>
            <b>{p.transit.text.split(' · ')[0]}</b>
            <span>{p.transit.text.split(' · ')[1]}</span>
          </div>
        </div>
      )}

      <div className="actions">
        <button onClick={() => toast(`Calling ${fn}… (not part of this prototype)`)}><I.Phone size={18} />Contact</button>
        <button onClick={() => toast('Directions aren’t part of this prototype')}><I.Directions size={18} />Directions</button>
        <button onClick={() => push('personTags', { id: p.id })}><I.Tag size={18} />Tags</button>
      </div>

      <div className="section-label">Tags</div>
      <div className="group">
        <button className="row tags-row" onClick={() => push('personTags', { id: p.id })}>
          <div className="pill-wrap">
            {eff.tags.length ? eff.tags.map((t) => <TagPill key={t.id} tag={t} />) : <span className="muted">No tags yet</span>}
          </div>
          <span className="link">Edit</span>
        </button>
      </div>

      <div className="section-label">What {fn} can see</div>
      <div className="group">
        <div className={'row sharing-row level-' + eff.level}>
          <span className="sharing-icon">{eff.level === 'paused' ? <I.Pause size={15} sw={2.6} /> : eff.level === 'approximate' ? <I.Target size={15} sw={2.4} /> : <I.Location size={15} sw={2.4} />}</span>
          <div className="row-main">
            <div className="row-title">{levelText.t}</div>
            <div className="row-sub wrap">{levelText.d}{eff.transitHidden && ` ${fn} can’t see how you’re traveling.`}</div>
          </div>
        </div>
        {eff.source.length > 0 && eff.source.map((t) => (
          <button key={t.id} className="row" onClick={() => push('tag', { id: t.id })}>
            <span className="dot lg" style={{ background: t.color }} />
            <div className="row-main"><div className="row-title sm">Set by {t.name}</div></div>
            <I.Chevron size={14} stroke="#C4C4C7" sw={2.6} />
          </button>
        ))}
      </div>
      <div className="footnote">
        {eff.tags.length > 1
          ? `${fn} has ${eff.tags.length} tags. When tags disagree, the most private setting wins.`
          : eff.tags.length === 1 ? `Change what ${fn} can see from the ${eff.tags[0].name} tag.` : `Add ${fn} to a tag to control what they can see.`}
      </div>

      <div className="section-label">Notifications</div>
      <div className="group">
        {alerts.length ? alerts.map((t) => (
          <button key={t.id} className="row" onClick={() => push('tag', { id: t.id })}>
            <span className="sharing-icon"><I.Bell size={15} sw={2.4} /></span>
            <div className="row-main">
              <div className="row-title sm">When {fn} {[t.settings.notifyArrive && 'arrives at', t.settings.notifyLeave && 'leaves'].filter(Boolean).join(' or ')} {t.settings.notifyPlace}</div>
              <div className="row-sub">From {t.name}</div>
            </div>
            <I.Chevron size={14} stroke="#C4C4C7" sw={2.6} />
          </button>
        )) : <div className="row"><span className="muted">No alerts. Turn them on from a tag.</span></div>}
      </div>

      <div className="group spaced">
        <button className="row danger-text" onClick={() => toast(`Stopped sharing with ${fn} (demo only, not saved)`)}>Stop Sharing My Location</button>
      </div>
    </div>
  );
}

/* ================================================================ Person → edit tags */
export function PersonTagsScreen({ ctx, params }) {
  const { byId, tags, pop, toggleMember, push } = ctx;
  const p = byId[params.id];
  const groups = [['Tags', tags.filter((t) => !t.event)], ['Event Tags', tags.filter((t) => t.event)]];
  return (
    <div className="screen-pad">
      <NavBar back={firstName(p)} onBack={pop} title="Tags" right={<button className="link bold" onClick={pop}>Done</button>} />
      <p className="intro">Pick the tags {firstName(p)} belongs to. Each tag decides what they can see of your location.</p>
      {groups.map(([label, list]) => list.length > 0 && (
        <div key={label}>
          <div className="section-label">{label}</div>
          <div className="group">
            {list.map((t) => {
              const on = t.members.includes(p.id);
              return (
                <button key={t.id} className="row" onClick={() => toggleMember(t.id, p.id)} aria-pressed={on}>
                  <span className="dot lg" style={{ background: t.color }} />
                  <div className="row-main">
                    <div className="row-title sm">{t.name}</div>
                    <div className="row-sub">{precisionLabel(t)}</div>
                  </div>
                  <CheckCircle on={on} color={t.color} />
                </button>
              );
            })}
          </div>
        </div>
      ))}
      <div className="group spaced">
        <button className="row link" onClick={() => push('newTag', { personId: p.id })}>New Tag…</button>
      </div>
    </div>
  );
}

const precisionLabel = (t) => t.settings.paused ? 'Sharing paused' : t.settings.precision === 'approximate' ? 'Approximate location' : 'Precise location';

/* ================================================================ Tags list */
export function TagsScreen({ ctx }) {
  const { tags, pop, push } = ctx;
  const regular = tags.filter((t) => !t.event), events = tags.filter((t) => t.event);
  const row = (t) => (
    <button key={t.id} className="row" onClick={() => push('tag', { id: t.id })}>
      <span className="dot lg" style={{ background: t.color }} />
      <div className="row-main">
        <div className="row-title sm">{t.name}</div>
        <div className="row-sub">
          {t.event ? `Ends ${t.ends} · removes itself` : precisionLabel(t)}
          {t.settings.hideOnMap && ' · hidden on map'}
        </div>
      </div>
      <span className="count">{t.members.length}</span>
      <I.Chevron size={14} stroke="#C4C4C7" sw={2.6} />
    </button>
  );
  return (
    <div className="screen-pad">
      <NavBar title="Tags" right={<button className="link bold" onClick={pop}>Done</button>} />
      <div className="section-label">Tags</div>
      <div className="group">{regular.length ? regular.map(row) : <div className="row muted">No tags</div>}</div>
      <div className="section-label">Event Tags</div>
      <div className="group">{events.length ? events.map(row) : <div className="row muted">No event tags</div>}</div>
      <div className="group spaced">
        <button className="row link" onClick={() => push('newTag', {})}>New Tag…</button>
        <button className="row link" onClick={() => push('newTag', { event: true })}>New Event Tag…</button>
      </div>
      <div className="footnote">Each tag can set how precisely people in it see you, plus alerts and pausing. If someone has several tags, the most private setting wins.</div>
    </div>
  );
}

/* ================================================================ Tag detail */
export function TagScreen({ ctx, params }) {
  const { tags, byId, pop, push, popTo, setTagSetting, updateTag, toggleMember, deleteTag, confirm, setSelectedTags, setQuery, setDetent } = ctx;
  const t = tags.find((x) => x.id === params.id);
  if (!t) return <div className="screen-pad"><NavBar back="Tags" onBack={pop} /><div className="empty">Tag deleted.</div></div>;
  const s = t.settings;
  const set = (k) => (v) => setTagSetting(t.id, k, v);

  const showInList = () => { setSelectedTags([t.id]); setQuery(''); popTo('people'); setDetent('medium'); };

  return (
    <div className="screen-pad">
      <NavBar back="Tags" onBack={pop} title={t.name} right={<button className="link bold" onClick={() => popTo('people')}>Done</button>} />

      <div className="group">
        <div className="row name-row">
          <span className="dot lg" style={{ background: t.color }} />
          <input value={t.name} onChange={(e) => updateTag(t.id, (x) => ({ ...x, name: e.target.value }))} aria-label="Tag name" />
        </div>
        <div className="row colors">
          {TAG_COLORS.map((c) => (
            <button key={c} className={'swatch' + (t.color === c ? ' on' : '')} style={{ background: c }} onClick={() => updateTag(t.id, (x) => ({ ...x, color: c }))} aria-label={`Color ${c}`} />
          ))}
        </div>
        {t.event && (
          <div className="row">
            <div className="row-main"><div className="row-title sm">Ends</div></div>
            <select className="select" value={t.ends} onChange={(e) => updateTag(t.id, (x) => ({ ...x, ends: e.target.value }))}>
              {EVENT_ENDS.map((o) => <option key={o}>{o}</option>)}
            </select>
          </div>
        )}
      </div>
      {t.event && <div className="footnote">Event tags remove themselves after the event ends, so temporary sharing doesn’t linger.</div>}

      <div className="section-label">{t.members.length} {t.members.length === 1 ? 'Person' : 'People'}</div>
      <div className="group">
        {t.members.map((id) => byId[id]).map((p) => (
          <div key={p.id} className="row">
            <Avatar person={p} size={30} />
            <div className="row-main"><div className="row-title sm">{p.name}</div></div>
            <button className="remove" onClick={() => toggleMember(t.id, p.id)} aria-label={`Remove ${p.name}`}><I.X size={10} stroke="#fff" sw={3.4} /></button>
          </div>
        ))}
        <button className="row link" onClick={() => push('tagAdd', { id: t.id })}>Add People…</button>
        <button className="row link" onClick={showInList}>Show only {t.name} in People</button>
      </div>

      <div className="section-label">Your Location</div>
      <div className="group">
        <div className="row"><Segmented value={s.precision} onChange={set('precision')} options={[{ value: 'precise', label: 'Precise' }, { value: 'approximate', label: 'Approximate' }]} /></div>
      </div>
      <div className="group spaced">
        <div className="row"><div className="row-main"><div className="row-title sm">Share transit information</div><div className="row-sub">Walking, driving, train and more</div></div><Toggle on={s.shareTransit !== false} onChange={set('shareTransit')} label="Share transit information" /></div>
      </div>
      <div className="footnote">Precise: they see your exact spot. Approximate: they see your general area (about a mile). Transit shows how you’re getting around.</div>

      <div className="section-label">Notifications</div>
      <div className="group">
        <div className="row"><div className="row-main"><div className="row-title sm">When someone arrives</div></div><Toggle on={s.notifyArrive} onChange={set('notifyArrive')} label="Notify when someone arrives" /></div>
        <div className="row"><div className="row-main"><div className="row-title sm">When someone leaves</div></div><Toggle on={s.notifyLeave} onChange={set('notifyLeave')} label="Notify when someone leaves" /></div>
        <button className="row" onClick={() => push('tagPlace', { id: t.id })} disabled={!s.notifyArrive && !s.notifyLeave}>
          <div className="row-main"><div className="row-title sm">Location</div></div>
          <span className="value">{s.notifyPlace}</span><I.Chevron size={14} stroke="#C4C4C7" sw={2.6} />
        </button>
      </div>

      <div className="section-label">Visibility</div>
      <div className="group">
        <div className="row"><div className="row-main"><div className="row-title sm">Pause sharing with this tag</div></div><Toggle on={s.paused} onChange={set('paused')} label="Pause sharing with this tag" /></div>
        <div className="row"><div className="row-main"><div className="row-title sm">Hide these people on map</div></div><Toggle on={s.hideOnMap} onChange={set('hideOnMap')} label="Hide these people on map" /></div>
      </div>
      <div className="footnote">
        {s.paused ? `${t.members.length} ${t.members.length === 1 ? 'person' : 'people'} can’t see your location until you turn this off.` : 'Pausing stops sharing with everyone in this tag without removing them.'}
      </div>

      <div className="group spaced">
        <button className="row danger-text" onClick={() => confirm({ title: `Delete “${t.name}”? People stay in your list, and any sharing settings from this tag are removed.`, action: 'Delete Tag', onConfirm: () => { deleteTag(t.id); popTo('tags'); } })}>Delete Tag</button>
      </div>
    </div>
  );
}

const EVENT_ENDS = ['Tonight', 'Tomorrow', 'Sat, Oct 31', 'Sun, Dec 13', 'In 1 week'];

/* ================================================================ Tag → add people */
export function TagAddPeopleScreen({ ctx, params }) {
  const { tags, PEOPLE, pop, toggleMember } = ctx;
  const t = tags.find((x) => x.id === params.id);
  const [q, setQ] = useState('');
  if (!t) return null;
  const list = PEOPLE.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()) || p.city.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <div className="screen-pad">
      <NavBar back={t.name} onBack={pop} title="Add People" right={<button className="link bold" onClick={pop}>Done</button>} />
      <label className="search full">
        <I.Search size={15} stroke="#8E8E93" sw={2.4} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search people or places" aria-label="Search people to add" />
      </label>
      <div className="section-label">{t.members.length} selected</div>
      <div className="group">
        {list.map((p) => {
          const on = t.members.includes(p.id);
          return (
            <button key={p.id} className="row" onClick={() => toggleMember(t.id, p.id)} aria-pressed={on}>
              <Avatar person={p} size={30} />
              <div className="row-main"><div className="row-title sm"><Highlight text={p.name} q={q} /></div><div className="row-sub">{p.city}, CA</div></div>
              <CheckCircle on={on} color={t.color} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ================================================================ New tag */
export function NewTagScreen({ ctx, params }) {
  const { tags, pop, createTag, replaceTop, byId } = ctx;
  const [name, setName] = useState('');
  const [color, setColor] = useState(() => TAG_COLORS.find((c) => !tags.some((t) => t.color === c)) || TAG_COLORS[tags.length % TAG_COLORS.length]);
  const [event, setEvent] = useState(!!params.event);
  const [ends, setEnds] = useState('Sun, Dec 13');
  const [precision, setPrecision] = useState('precise');
  const [shareTransit, setShareTransit] = useState(true);
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus(); }, []);
  const valid = name.trim().length > 0;

  const create = () => {
    if (!valid) return;
    const id = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36);
    createTag({ id, name: name.trim(), color, event, ends: event ? ends : undefined,
      members: params.personId ? [params.personId] : [], settings: { ...defaultTagSettings(), precision, shareTransit } });
    replaceTop('tag', { id });
  };

  return (
    <div className="screen-pad">
      <NavBar back="Cancel" onBack={pop} title={event ? 'New Event Tag' : 'New Tag'} right={<button className="link bold" disabled={!valid} onClick={create}>Create</button>} />
      <div className="group">
        <div className="row name-row">
          <span className="dot lg" style={{ background: color }} />
          <input ref={ref} value={name} onChange={(e) => setName(e.target.value)} placeholder={event ? 'e.g. Tahoe Ski Trip' : 'e.g. Study Group'} aria-label="Tag name"
            onKeyDown={(e) => e.key === 'Enter' && create()} />
        </div>
        <div className="row colors">
          {TAG_COLORS.map((c) => <button key={c} className={'swatch' + (color === c ? ' on' : '')} style={{ background: c }} onClick={() => setColor(c)} aria-label={`Color ${c}`} />)}
        </div>
      </div>

      <div className="group spaced">
        <div className="row"><div className="row-main"><div className="row-title sm">Event tag</div><div className="row-sub">Removes itself when the event ends</div></div><Toggle on={event} onChange={setEvent} label="Event tag" /></div>
        {event && (
          <div className="row">
            <div className="row-main"><div className="row-title sm">Ends</div></div>
            <select className="select" value={ends} onChange={(e) => setEnds(e.target.value)}>{EVENT_ENDS.map((o) => <option key={o}>{o}</option>)}</select>
          </div>
        )}
      </div>

      <div className="section-label">Your Location</div>
      <div className="group">
        <div className="row"><Segmented value={precision} onChange={setPrecision} options={[{ value: 'precise', label: 'Precise' }, { value: 'approximate', label: 'Approximate' }]} /></div>
      </div>
      <div className="group spaced">
        <div className="row"><div className="row-main"><div className="row-title sm">Share transit information</div><div className="row-sub">Walking, driving, train and more</div></div><Toggle on={shareTransit} onChange={setShareTransit} label="Share transit information" /></div>
      </div>
      <div className="footnote">
        {params.personId ? `${byId[params.personId].name} will be added to this tag. ` : 'You’ll add people next. '}
        You can change alerts and visibility after creating it.
      </div>
    </div>
  );
}

/* ================================================================ Tag → alert place */
export function TagPlaceScreen({ ctx, params }) {
  const { tags, pop, setTagSetting } = ctx;
  const t = tags.find((x) => x.id === params.id);
  if (!t) return null;
  return (
    <div className="screen-pad">
      <NavBar back={t.name} onBack={pop} title="Location" />
      <div className="section-label">Notify me at</div>
      <div className="group">
        {ALERT_PLACES.map((pl) => (
          <button key={pl} className="row" onClick={() => { setTagSetting(t.id, 'notifyPlace', pl); pop(); }}>
            <div className="row-main"><div className="row-title sm">{pl}</div></div>
            {t.settings.notifyPlace === pl && <I.Check size={16} stroke="#0A84FF" sw={2.8} />}
          </button>
        ))}
      </div>
    </div>
  );
}
