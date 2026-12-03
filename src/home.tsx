import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { getGame } from './catalog.ts'
import { maxIdea, readDraft, validateIdea, writeDraft } from './forms.ts'
import { art, GameGrid, PageTitle } from './ui.tsx'
import { MotionScene, MotionToggle } from './preview.tsx'

const example = 'A forest platformer where a tiny explorer collects sun coins to open a moss-covered portal.'
const previews = [
  { id: 'mosslight-ruins', title: 'Mosslight Ruins', format: '2D', alt: 'Pixel explorer jumps toward a moonlit portal' },
  { id: 'dune-dash', title: 'Dune Dash', format: '3D', alt: 'A low-poly explorer crosses an obstacle course between sandstone cliffs' },
  { id: 'cloudroot-peak', title: 'Cloudroot Peak', format: '3D', alt: 'An explorer jumps across floating islands above the clouds' },
] as const
const featured = ['mosslight-ruins', 'cloudroot-peak', 'relay-overdrive'].flatMap(id => {
  const game = getGame(id)
  return game ? [game] : []
})

const steps = [
  { icon: 'potion', title: 'Describe', text: 'Start with a game idea, a setting, or a mechanic you want to try.' },
  { icon: 'coin', title: 'Generate & customize', text: 'The planned builder assembles a first version you can refine with plain-language edits.' },
  { icon: 'flag', title: 'Publish & share', text: 'Give your game its own link to share with friends in the full service.' },
]

export function Home() {
  const [active, setActive] = useState<number>(0)
  const current = previews[active]
  const [idea, setIdea] = useState(() => readDraft('game-idea'))
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [hasDraft, setHasDraft] = useState(() => Boolean(readDraft('game-idea')))
  const input = useRef<HTMLTextAreaElement>(null)

  function update(value: string) {
    setIdea(value)
    setError('')
    setStatus('')
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const message = validateIdea(idea)
    setError(message)
    setStatus('')
    if (message) {
      input.current?.focus()
      return
    }
    const saved = writeDraft('game-idea', idea.trim())
    if (saved) setHasDraft(true)
    setStatus(saved
      ? 'Draft saved for this tab. AI generation is planned for the full service.'
      : 'This browser could not save the draft. Your idea is still in the text box.')
  }

  return <>
    <PageTitle title="Home" />
    <section className="hero">
      <div className="container hero-grid">
        <div className="hero-content">
          <h1>Your idea.<br /><em>Your game.</em></h1>
          <p className="hero-copy">Sketch a game in plain language, then explore 2D and 3D ideas from the gallery.</p>
          <form onSubmit={submit} noValidate className="idea-form">
            <label htmlFor="idea">Game idea</label>
            <textarea ref={input} id="idea" value={idea} rows={2} required
              onChange={event => update(event.target.value)} placeholder="A forest platformer with a tiny explorer…"
              aria-invalid={Boolean(error)} aria-describedby={error ? 'idea-help idea-error idea-scope' : 'idea-help idea-scope'} />
            <div className="idea-help" id="idea-help">
              <button type="button" className="text-button" onClick={() => { update(example); input.current?.focus() }}>Use an example</button>
              <span>{Array.from(idea.trim()).length.toLocaleString('en')} / {maxIdea.toLocaleString('en')}</span>
            </div>
            {error && <p className="error" id="idea-error">{error}</p>}
            <div className="actions">
              <button className="button">Save game idea</button>
              <Link className="button outline" to="/explore">Explore games</Link>
            </div>
            <p className="hint" id="idea-scope">Drafts stay in this tab. Game generation is planned.</p>
            <div role="status">{status && <p className="notice">{status}</p>}</div>
            {hasDraft && <button type="button" className="text-button" onClick={() => {
              const cleared = writeDraft('game-idea', '')
              if (cleared) { update(''); setHasDraft(false) }
              setStatus(cleared ? 'Draft cleared.' : 'This browser could not clear the saved draft.')
              input.current?.focus()
            }}>Clear saved draft</button>}
          </form>
        </div>
        <figure className="hero-art">
          <div className="hero-stage" key={current.id}>
            <MotionScene name={current.id === 'mosslight-ruins' ? 'portal' : current.id} alt={current.alt} eager />
          </div>
          <figcaption>
            <div className="preview-switcher" aria-label="Featured previews" role="group">
              {previews.map((preview, index) => <button type="button" key={preview.id} aria-pressed={index === active}
                onClick={() => setActive(index)}>{preview.title} <span>{preview.format}</span></button>)}
            </div>
            <div className="preview-actions">
              <Link to={`/games/${current.id}`}>View {current.title}</Link>
              <MotionToggle />
            </div>
          </figcaption>
        </figure>
      </div>
    </section>
    <section className="container section" aria-labelledby="how-title">
      <div className="section-heading"><h2 id="how-title">How it works</h2></div>
      <div className="steps">
        {steps.map(step => <article className="step" key={step.title}>
          <span className="step-icon"><img src={art(step.icon)} alt="" width="32" height="32" /></span>
          <div><h3>{step.title}</h3><p>{step.text}</p></div>
        </article>)}
      </div>
    </section>
    <section className="container section featured" aria-labelledby="featured-title">
      <div className="section-heading"><div><h2 id="featured-title">From the gallery</h2><p>Explore sample games and find a concept to remix.</p></div>
        <Link className="button outline" to="/explore">View all games</Link></div>
      <GameGrid games={featured} />
    </section>
  </>
}
