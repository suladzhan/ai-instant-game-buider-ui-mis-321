import { useEffect, useRef, type ReactNode } from 'react'
import { Outlet, useLocation, useNavigationType } from 'react-router-dom'
import { Link, NavLink } from './navigation.tsx'
import type { PublishedGame } from './catalog.ts'
import { MotionScene, MusicToggle } from './preview.tsx'

export const art = (name: string) => `${import.meta.env.BASE_URL}art/${name}.png`

export function Scene({ name, alt, eager = false }: { name: string; alt: string; eager?: boolean }) {
  return <img src={art(name)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" className="scene" />
}

function Brand() {
  return <Link className="brand" to="/">
    <img src={art('potion')} width="32" height="32" alt="" />
    <span>Gamebrew</span>
  </Link>
}

const team = [
  ['Suleiman Dzhankhuvatov', '2024502234'],
  ['Furkan Kaan Ünal', '2024502225'],
  ['Selim Fahri Yücesan', '2024502240'],
  ['Ahmet Burak Özgenç', '2026502006'],
]

export function Layout() {
  const { pathname } = useLocation()
  const lastPath = useRef(pathname)
  const navigationType = useNavigationType()
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  return <>
    <button className="skip-link" onClick={() => { main.current?.focus(); main.current?.scrollIntoView() }}>Skip to content</button>
    <header className="site-header">
      <div className="container header-inner">
        <Brand />
        <nav aria-label="Main">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/explore" className={({ isActive }) => isActive || pathname.startsWith('/games/') ? 'active' : ''}>Game Gallery</NavLink>
          <NavLink to="/register" className="button small outline">Register</NavLink>
          <MusicToggle />
        </nav>
      </div>
    </header>
    <main id="main-content" tabIndex={-1} ref={main}>
      <div key={pathname} className={lastPath.current !== pathname && navigationType === 'POP' ? 'reel-fallback' : undefined}><Outlet /></div>
    </main>
    <footer className="site-footer">
      <div className="container footer-inner">
        <Brand />
        <p>MIS321 interface prototype · <a href={`${import.meta.env.BASE_URL}licenses/music.txt`}>Music credit</a></p>
        <Link to="/explore">Game Gallery</Link>
      </div>
      <section className="container team-credits" aria-labelledby="team-title">
        <h2 id="team-title">Project team</h2>
        <ul>{team.map(([name, number]) => <li key={number}><span>{name}</span><small>{number}</small></li>)}</ul>
      </section>
    </footer>
  </>
}

export function GameGrid({ games, gallerySearch }: { games: PublishedGame[]; gallerySearch?: string }) {
  return <div className="game-grid">{games.map(game => <article className="game-card" key={game.id}>
    <MotionScene name={game.id} alt="" />
    <div className="game-card-body">
      <span className="tag">{game.type}</span>
      <h3><Link to={`/games/${game.id}`} state={{ gallerySearch }}>{game.title}</Link></h3>
      <p>{game.description}</p>
      <span className="byline">By {game.creator}</span>
    </div>
  </article>)}</div>
}

export function Breadcrumbs({ children }: { children: ReactNode }) {
  return <nav className="breadcrumbs" aria-label="Breadcrumb"><ol><li><Link to="/">Home</Link></li>{children}</ol></nav>
}

export function PageTitle({ title }: { title: string }) {
  useEffect(() => {
    document.title = title === 'Home' ? 'Gamebrew' : `${title} | Gamebrew`
  }, [title])
  return null
}

export function NotFound({ game = false }: { game?: boolean }) {
  return <section className="container page empty">
    <PageTitle title={game ? 'Game not found' : 'Page not found'} />
    <img src={art('astronaut')} alt="" width="64" height="64" />
    <h1>{game ? 'Game not found' : 'Page not found'}</h1>
    <p>{game ? 'This game is unavailable in the public gallery.' : 'This address does not match a page in the prototype.'}</p>
    <Link className="button" to="/explore">Browse the game gallery</Link>
  </section>
}
