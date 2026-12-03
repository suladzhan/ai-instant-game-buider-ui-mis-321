import { lazy, Suspense, useState } from 'react'
import { useLocation, useParams, useSearchParams } from 'react-router-dom'
import { Link, useReelNavigate } from './navigation.tsx'
import { formatDate, gameTypes, getGame, getResults, popularityLevels, publicGames, publishedYears, readGallery } from './catalog.ts'
import { writeDraft } from './forms.ts'
import { MotionScene, MotionToggle } from './preview.tsx'
import type { ArcadeId } from './live-world.tsx'

const LiveWorld = lazy(() => import('./live-world.tsx'))
const worlds = new Set<string>(['dune-dash', 'cloudroot-peak', 'lantern-below', 'emberline-run', 'pulse-range'])

function GamePreview({ id, title }: { id: string; title: string }) {
  const [live, setLive] = useState(false)
  return <figure className="detail-art">
    {live
      ? <Suspense fallback={<MotionScene name={id} alt={`Preview of ${title}`} eager />}><LiveWorld id={id as ArcadeId} /></Suspense>
      : <MotionScene name={id} alt={`Preview of ${title}`} eager />}
    <figcaption className="preview-actions">
      {worlds.has(id)
        ? <button type="button" className="button outline small" onClick={() => setLive(!live)}>
            {live ? 'Back to preview' : id === 'lantern-below' ? 'Explore in 3D' : 'Play demo'}
          </button>
        : <span>Game preview</span>}
      {(!live || id === 'lantern-below') && <MotionToggle />}
    </figcaption>
  </figure>
}
import { art, Breadcrumbs, GameGrid, NotFound, PageTitle } from './ui.tsx'

const groups = [
  { key: 'type', title: 'Game type', options: gameTypes },
  { key: 'popularity', title: 'Sample popularity', options: popularityLevels },
  { key: 'year', title: 'Published year', options: publishedYears },
] as const

type FilterKey = typeof groups[number]['key']

export function Explore() {
  const [params, setParams] = useSearchParams()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const query = readGallery(params)
  const results = getResults(query)
  const active = groups.flatMap(group => query[group.key].map(value => ({ key: group.key, value, title: group.title })))
  const hasFilters = Boolean(query.q || active.length || query.sort !== 'featured')

  function filter(key: FilterKey, value: string, checked: boolean) {
    const next = new URLSearchParams(params)
    next.delete(key, value)
    if (checked) next.append(key, value)
    setParams(next)
  }

  function update(key: 'q' | 'sort', value: string, replace = false) {
    const next = new URLSearchParams(params)
    if (value && !(key === 'sort' && value === 'featured')) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace })
  }

  return <div className="container page gallery">
    <PageTitle title="Game Gallery" />
    <Breadcrumbs><li aria-current="page">Game Gallery</li></Breadcrumbs>
    <div className="page-heading">
      <h1>Game Gallery</h1>
      <p>Browse sample public games by type, popularity or date. Open any game to see its concept and remix ideas.</p>
    </div>
    <div className="gallery-layout">
      <aside className="filters" aria-label="Gallery filters">
        <button className="button outline mobile-filters" type="button" aria-expanded={open} aria-controls="filter-groups"
          onClick={() => setOpen(!open)}>{open ? 'Hide filters' : 'Show filters'}{active.length > 0 && ` (${active.length})`}</button>
        <div className={open ? 'filter-groups expanded' : 'filter-groups'} id="filter-groups">
          <div className="filter-heading"><h2>Filters</h2>{hasFilters && <button className="text-button" onClick={() => setParams({})}>Reset all</button>}</div>
          {groups.map(group => <fieldset key={group.key}>
            <legend>{group.title}</legend>
            {group.options.map(value => {
              const checked = (query[group.key] as readonly string[]).includes(value)
              return <label key={value} className="check filter-option">
                <input type="checkbox" checked={checked} onChange={event => filter(group.key, value, event.target.checked)} />
                <span>{value}</span>
              </label>
            })}
          </fieldset>)}
        </div>
      </aside>
      <section className="results" aria-labelledby="results-heading">
        <h2 className="sr-only" id="results-heading">Gallery results</h2>
        <div className="search-row">
          <div className="field search-field"><label htmlFor="game-search">Search games</label>
            <input id="game-search" type="search" value={query.q} placeholder="Title, tag or creator…"
              onChange={event => update('q', event.target.value, true)} /></div>
          <div className="field sort-field"><label htmlFor="sort">Sort by</label>
            <select id="sort" value={query.sort} onChange={event => update('sort', event.target.value)}>
              <option value="featured">Featured</option><option value="newest">Newest</option>
              <option value="popular">Sample popularity</option><option value="name">Name A–Z</option>
            </select></div>
        </div>
        <div className="result-meta">
          <p role="status">{results.length} {results.length === 1 ? 'game' : 'games'} found</p>
          <MotionToggle />
          {active.length > 0 && <div className="chips" aria-label="Active filters">
            {active.map(({ key, value, title }) => <button type="button" className="chip" key={`${key}-${value}`}
              aria-label={`Remove ${title.toLowerCase()} filter: ${value}`} onClick={() => filter(key, value, false)}>
              {value} <span aria-hidden="true">×</span></button>)}
          </div>}
        </div>
        {results.length ? <GameGrid games={results} gallerySearch={location.search} /> : <div className="empty">
          <img src={art('astronaut')} width="64" height="64" alt="" />
          <h2>No games found</h2><p>Try a different search or clear the filters to see all sample games.</p>
          <button type="button" className="button" onClick={() => setParams({})}>Clear filters</button>
        </div>}
      </section>
    </div>
  </div>
}

export function GameDetails() {
  const game = getGame(useParams().id)
  const navigate = useReelNavigate()
  const { state } = useLocation()
  if (!game) return <NotFound game />
  const gallerySearch = typeof state?.gallerySearch === 'string' ? state.gallerySearch : ''
  const backTo = { pathname: '/explore', search: gallerySearch }
  const related = publicGames.filter(item => item.id !== game.id)
    .sort((a, b) => Number(b.creator === game.creator) - Number(a.creator === game.creator)
      || Number(b.tags.some(tag => game.tags.includes(tag))) - Number(a.tags.some(tag => game.tags.includes(tag))))
    .slice(0, 3)

  function remix(id: string) {
    writeDraft('remix', id)
    navigate('/register', { state: { remixId: id, gallerySearch } })
  }

  return <div className="container page">
    <PageTitle title={game.title} />
    <Breadcrumbs><li><Link to={backTo}>Game Gallery</Link></li><li aria-current="page">{game.title}</li></Breadcrumbs>
    <div className="details-grid">
      <GamePreview key={game.id} id={game.id} title={game.title} />
      <section className="detail-panel">
        <div className="tags"><span className="tag">{game.type}</span>{game.tags.map(tag => <span className="tag secondary" key={tag}>{tag}</span>)}</div>
        <h1>{game.title}</h1>
        <p className="detail-description">{game.description}</p>
        <dl className="detail-meta">
          <div><dt>Original creator</dt><dd>{game.creator}</dd></div>
          <div><dt>Sample publish date</dt><dd><time dateTime={game.published}>{formatDate(game.published)}</time></dd></div>
        </dl>
        <button className="button" onClick={() => remix(game.id)}>Remix this game</button>
        <p className="hint">Continue to demo registration with this game selected.</p>
        <Link to={backTo}>Back to gallery</Link>
      </section>
    </div>
    <div className="details-notes">
      <section><h2>Game objective</h2><p>{game.objective}</p></section>
      <section><h2>{worlds.has(game.id) && game.id !== 'lantern-below' ? 'Game mechanics' : 'Planned mechanics'}</h2><ul>{game.mechanics.map(item => <li key={item}>{item}</li>)}</ul></section>
      <section><h2>Remix idea</h2><p>{game.remixIdea}</p></section>
    </div>
    <section className="section related" aria-labelledby="related-title">
      <div className="section-heading"><h2 id="related-title">Related games</h2></div>
      <GameGrid games={related} gallerySearch={gallerySearch} />
    </section>
  </div>
}
