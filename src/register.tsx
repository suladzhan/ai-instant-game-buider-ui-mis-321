import { useRef, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getGame } from './catalog.ts'
import { readDraft, validateRegistration, type Registration, type RegistrationErrors } from './forms.ts'
import { art, Breadcrumbs, PageTitle, Scene } from './ui.tsx'

const blank: Registration = { name: '', email: '', age: '', password: '', confirm: '', acknowledged: false }
type TextField = 'name' | 'email' | 'password' | 'confirm'

export function Register() {
  const [values, setValues] = useState(blank)
  const [errors, setErrors] = useState<RegistrationErrors>({})
  const [show, setShow] = useState(false)
  const [done, setDone] = useState(false)
  const form = useRef<HTMLFormElement>(null)
  const success = useRef<HTMLHeadingElement>(null)
  const { state } = useLocation()
  const remix = getGame(state?.remixId || readDraft('remix'))
  const gallerySearch = typeof state?.gallerySearch === 'string' ? state.gallerySearch : ''

  function change<K extends keyof Registration>(key: K, value: Registration[K]) {
    setValues(previous => ({ ...previous, [key]: value }))
    setErrors(previous => ({ ...previous, [key]: undefined }))
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validation = validateRegistration(values)
    setErrors(validation)
    const first = Object.keys(validation)[0]
    if (first) {
      const element = form.current?.elements.namedItem(first)
      if (element instanceof HTMLElement) element.focus()
      return
    }
    setValues(blank)
    setShow(false)
    setDone(true)
    requestAnimationFrame(() => success.current?.focus())
  }

  function field(key: TextField, label: string, type: string, autoComplete: string, help?: string) {
    const message = errors[key]
    const describedBy = [help ? `${key}-help` : '', message ? `${key}-error` : ''].filter(Boolean).join(' ')
    return <div className="field">
      <label htmlFor={key}>{label}{key === 'name' && <small>Optional</small>}</label>
      <div className={key === 'password' ? 'password-control' : undefined}>
        <input id={key} name={key} type={type} value={values[key]} autoComplete={autoComplete}
          required={key !== 'name'} onChange={event => change(key, event.target.value)}
          aria-invalid={Boolean(message)} aria-describedby={describedBy || undefined} />
        {key === 'password' && <button className="text-button" type="button" onClick={() => setShow(!show)}>{show ? 'Hide' : 'Show'} passwords</button>}
      </div>
      {help && <p className="hint" id={`${key}-help`}>{help}</p>}
      {message && <p className="error" id={`${key}-error`}>{message}</p>}
    </div>
  }

  return <div className="container page">
    <PageTitle title="Registration" />
    <Breadcrumbs><li aria-current="page">Registration</li></Breadcrumbs>
    <div className="registration-grid">
      <section className="form-panel">
        {done ? <div className="signup-success">
          <img src={art('coin')} width="48" height="48" alt="" />
          <h1 ref={success} tabIndex={-1}>Demo complete</h1>
          <p>Your entries passed validation. This prototype did not create an account or send a verification email.</p>
          <Link className="button" to="/explore">Explore games</Link>
        </div> : <>
          <h1>Create your account</h1>
          <p className="intro">Try the registration form with example details. Your entries are used only for validation.</p>
          {remix && <p className="remix-context">Selected for remix <strong>{remix.title}</strong></p>}
          <form ref={form} onSubmit={submit} noValidate>
            {field('name', 'Display name', 'text', 'nickname')}
            {field('email', 'Email address', 'email', 'email')}
            <div className="field">
              <label htmlFor="age">Age range</label>
              <select id="age" name="age" required value={values.age} onChange={event => change('age', event.target.value)}
                aria-invalid={Boolean(errors.age)} aria-describedby={errors.age ? 'age-error' : values.age === 'minor' ? 'minor-notice' : undefined}>
                <option value="">Select an age range</option><option value="minor">Under 18</option><option value="adult">18 or older</option>
              </select>
              {errors.age && <p className="error" id="age-error">{errors.age}</p>}
              <div role="status">{values.age === 'minor' && <p className="notice" id="minor-notice">The full service plans to turn public sharing and comments off by default for minors and display a parent or guardian consent notice where applicable.</p>}</div>
            </div>
            {field('password', 'Password', show ? 'text' : 'password', 'new-password', 'Use at least 8 characters.')}
            {field('confirm', 'Confirm password', show ? 'text' : 'password', 'new-password')}
            <div className="field">
              <label className="check">
                <input name="acknowledged" type="checkbox" required checked={values.acknowledged}
                  onChange={event => change('acknowledged', event.target.checked)}
                  aria-invalid={Boolean(errors.acknowledged)} aria-describedby={errors.acknowledged ? 'ack-error' : undefined} />
                <span>I understand this demo does not create an account.</span>
              </label>
              {errors.acknowledged && <p className="error" id="ack-error">{errors.acknowledged}</p>}
            </div>
            <div className="actions"><button className="button">Submit demo registration</button><Link to="/">Back to home</Link></div>
          </form>
        </>}
      </section>
      <aside className="register-art">
        <Scene name={remix?.id ?? 'portal'} alt="" eager />
        <div className="register-art-copy">
          <p className="eyebrow"><span aria-hidden="true" /> {remix ? 'Selected game' : 'Creator setup'}</p>
          <h2>{remix ? remix.title : 'Make it yours.'}</h2>
          <p>{remix ? `Original game by ${remix.creator}. The full service requires a Creator account to start a remix.` : 'A Creator account is required to keep projects and publish them in the full service.'}</p>
          <Link to={remix ? `/games/${remix.id}` : '/explore'} state={{ gallerySearch }}>{remix ? 'Back to game' : 'Browse the game gallery'}</Link>
        </div>
      </aside>
    </div>
  </div>
}
